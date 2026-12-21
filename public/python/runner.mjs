// SPDX-License-Identifier: MPL-2.0
// Data is provided by the host in memory. No CDN, package installation or server execution.
const limit = 12000
const local = "https://python.invalid/"
const deliver = self.postMessage.bind(self)
async function hostModule(content) {
  const url = "data:text/javascript;charset=UTF-8," + encodeURIComponent(new TextDecoder().decode(content))
  return import(url)
}

self.onmessage = async ({ data: { assets, source } }) => {
  self.onmessage = null
  let output = ""
  try {
    // Serve only the two byte streams that loadPyodide would otherwise fetch.
    self.fetch = async url => {
      if (String(url) === local + "pyodide.asm.wasm")
        return new Response(assets["pyodide.asm.wasm"], { headers: { "Content-Type": "application/wasm" } })
      if (String(url) === local + "python_stdlib.zip")
        return new Response(assets["python_stdlib.zip"])
      throw new Error("练习环境不支持联网。")
    }
    const [{ loadPyodide }, { default: createPyodideModule }] = await Promise.all([
      hostModule(assets["pyodide.mjs"]), hostModule(assets["pyodide.asm.mjs"])
    ])
    const py = await loadPyodide({
      createPyodideModule,
      indexURL: local,
      packageBaseUrl: local,
      jsglobals: Object.create(null),
      lockFileContents: new TextDecoder().decode(assets["pyodide-lock.json"]),
    })
    const decoder = new TextDecoder()
    const write = bytes => {
      if (output.length < limit) output += decoder.decode(bytes, { stream: true }).slice(0, limit - output.length)
      return bytes.length
    }
    py.setStdout({ write })
    py.setStderr({ write })
    deliver({ type: "running" })
    py.runPython(source, { filename: "tea.py" })
    py.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()")
    deliver({ type: "done", message: output + (output.length >= limit ? "\n…已截断输出。" : "") })
  } catch (error) {
    const message = String(error.message || error)
      .replace(/  File "\/lib\/python[^]*?(?=  File "tea\.py")/, "")
      .slice(-3000)
    deliver({ type: "error", message: output + "\n" + message })
  }
}
