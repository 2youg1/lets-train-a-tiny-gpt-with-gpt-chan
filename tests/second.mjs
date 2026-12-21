// SPDX-License-Identifier: MPL-2.0
// From the project root: node tests/second.mjs
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {secondAnswers} from './secondAnswers.mjs'

const fixture = {
  name:'serve-second-fixture',
  configureServer(vite) {
    vite.middlewares.use('/__second__', (_req,res)=>{
      res.setHeader('Content-Type','text/html; charset=utf-8')
      res.end(`<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
    <style>body{background:#14233a}main{margin:16px auto;width:92%;max-width:900px;padding:6px}</style>
    <body><div id="game"></div><script type="module" src="/tests/secondFixture.tsx"></script>`)
    })
  }
}
const server = await createServer({plugins:[fixture],server:{host:'127.0.0.1',port:4231,hmr:false},logLevel:'error'})
await server.listen()
const browser = await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
const errors=[]
try {
  const page=await browser.newPage({viewport:{width:1280,height:768},reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>{errors.push(e.stack); console.error(e.stack)})
  page.on('console',msg=>{if(['warning','error'].includes(msg.type()))errors.push(msg.text())})
  const url=server.resolvedUrls.local[0]+'__second__'
  await page.goto(url,{timeout:45000})
  await page.locator('.st-lab').waitFor({timeout:10000})
  const selector=page.locator('select')
  const ids=await selector.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
  assert.equal(ids.length,19)
  const lab=page.locator('.st-lab')
  const button=txt=>page.getByRole('button',{name:txt,exact:true})
  const click=txt=>button(txt).click()
  const move=async(id)=>{
    await selector.selectOption(id)
    await page.locator(`.st-lab[data-id=${id}]`).waitFor()
  }
  const checkFit=async(id,step)=>{
    for(const [width,height] of [[320,680],[780,360],[1280,768]]) {
      await page.setViewportSize({width,height})
      const fit=await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1)
      assert(fit,`${id} overflows at ${width}px in ${step}`)
      if(process.env.SECOND_SHOTS && [320,1280].includes(width) && ['metric','kv','speedrun','baseline','rules','variance','benchmark'].includes(id)){
        await page.screenshot({path:`${process.env.SECOND_SHOTS}${id}_${width}_${step}.png`})
      }
    }
  }
  // Try wrong answers, demonstrate, verify, advance each round and execute each code sample.
  for (const id of ids) {
    await move(id)
    let step=0
    do {
      step++
      assert(step<=(id==='benchmark'?6:5),id+' round loop')
      await checkFit(id,step)
      await click('检查结果')
      await page.locator('.st-error').waitFor()
      await click('看提示')
      await click('请她示范')
      await click('检查结果')
      await page.locator('.st-good,.st-solved').waitFor()
      if(await page.locator('.st-solved').count()) break
      await click('下一步')
    } while(true)
    await checkFit(id,'solved')
    await click('收进手账')
    const note=await page.locator('output').textContent()
    assert(note.includes('天文台模拟实验'),id+' missing code')
    if(!note.includes('import torch')){
      const result=execFileSync('python3',['-I','-'],{input:note,encoding:'utf8'})
      assert(result.trim(),id+' code lacks output')
      if(id==='speedrun') assert(result.endsWith('True\n'))
    }
    console.log(id,step,'round(s) passed')
  }
  const solutions=secondAnswers(page)
  for(const id of ids) {
    await move(id)
    for(const [i,solve] of solutions[id].entries()) {
      if(i>0) await click('下一步')
      await solve()
      await click('检查结果')
      await page.locator('.st-good,.st-solved').waitFor()
    }
    await click('收进手账')
    const note=await page.locator('output').textContent()
    assert(note.includes('天文台模拟实验'),id+' missing code')
    if (id === 'speedrun') assert(note.includes('steps = 800'))
    console.log(id,'manual path passed')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  await server.close()
}
