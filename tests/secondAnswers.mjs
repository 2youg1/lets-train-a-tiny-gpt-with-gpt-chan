// SPDX-License-Identifier: MPL-2.0
// Exercise each board by changing real inputs. Alternative solutions are intentional.
import {strict as assert} from 'node:assert'

export function secondAnswers(page) {
  const console=page.locator('.st-console')
  const set=async (...values)=>{
    for(const [i,v] of values.entries()) await console.locator('input').nth(i).fill(String(v))
  }
  const pick=async (...choices)=>{
    for(const [i,v] of choices.entries())
      await console.locator('.st-select').nth(i).locator('button').nth(v).click()
  }
  const tap=async (...indices)=>{
    for(const i of indices) await console.locator('button').nth(i).click()
  }
  const contains=async text=>assert((await console.innerText()).includes(text),text)
  return {
    baseline:[async()=>{await tap(5,5,5,5,5,0);await contains('130 · 131 · 132 · 135 · 160')}],
    rules:[()=>tap(3,0)],
    profile:[async()=>{await tap(2,1);await contains('1.60×')}],
    batch:[async()=>{await pick(2,2);await contains('16 / 20 GiB');await contains('128 / 128 条')}],
    precision:[()=>pick(2,0)],
    flash:[async()=>{await set(5);await contains('5.00')}],
    adam:[async()=>{await set(8);await pick(1)}],
    muon:[()=>tap(3,1)],
    schedule:[async()=>{await set(3,9);await contains('恒定 8 步')}],
    parallel:[()=>tap(2,3,4,4,5,5,6,6,6,7,7,7)],
    comm:[async()=>{await set(5,4);await contains('总计 12 ms')}],
    kv:[()=>tap(0,1,2,3),async()=>{await set(5,4);await contains('5+6+7+8 = 26')}],
    gqa:[async()=>{await pick(2,2);await contains('64 / 64 MiB')}],
    decode:[async()=>{await pick(2,0);await contains('120.5')}],
    leak:[()=>tap(2,5,0),async()=>{await set(4);await tap(2,0)}],
    metric:[async()=>{await tap(6,7,4,5);await contains("4 / 4")},async()=>{await set(60);await contains('75%')},async()=>{await set(40);await contains('100%')}],
    variance:[()=>pick(1,2,0),()=>pick(1),()=>pick(0)],
    benchmark:[()=>tap(5,4,2,0),()=>pick(2,1),()=>tap(4,2),async()=>{await tap(1,2,0);await pick(1);await contains('25 个百分点')},async()=>{await set(5);await pick(0);await contains('85%')},()=>pick(2)],
    speedrun:[()=>tap(3,1,4,0,2),async()=>{
      assert.equal(await console.locator('input').inputValue(),'1000')
      await tap(0,1,3,4)
      await set(800)
      await tap(5)
      await contains('89.60 s')
      await contains('赶上了')
    }]
  }
}
