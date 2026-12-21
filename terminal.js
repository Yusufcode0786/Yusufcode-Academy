// Python engine (Pyodide) aur Run Code

// --- 1. PYODIDE (OFFLINE PYTHON ENGINE) SETUP ---
let harnessReady = false;
let pyodide = null;
let isPyodideLoading = false;

function loadPyodideScript() {
    return new Promise((resolve, reject) => {
        if (typeof loadPyodide !== 'undefined') { resolve(); return; }
        const script = document.createElement('script');
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Script load failed."));
        document.head.appendChild(script);
    });
}

async function initPyodide() {
    if (isPyodideLoading || pyodide) return;
    isPyodideLoading = true;
    
    const outputEl = document.getElementById('terminal-output');
    if(outputEl) outputEl.innerText = T("Python engine download ho raha hai...", "Downloading Python engine...");
    
    try {
        await loadPyodideScript();
        pyodide = await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/" });
        if(outputEl) outputEl.innerText = T("Python Engine Ready! Code likh kar 'Run Code' dabayein.", "Python engine ready! Write code and press Run Code.");
    } catch (error) {
        if(outputEl) outputEl.innerText = T("Error: Python load nahi ho paya. Internet check karke Run dabayein.", "Error: Python could not load. Check your internet and press Run.") + "\n(" + (error && error.message ? error.message : error) + ")";
    } finally {
        isPyodideLoading = false;
    }
}

async function ensureHarness() {
    if (!harnessReady) { await pyodide.runPythonAsync(PY_HARNESS); harnessReady = true; }
}

async function runPythonCode() {
    const outputEl = document.getElementById('terminal-output');
    if (!pyodide) {
        outputEl.innerText = T("Python load ho raha hai, thoda intezaar karein...", "Python is loading, please wait...");
        initPyodide();
        return;
    }
    outputEl.innerText = "Running...";
    try {
        await ensureHarness();
        const inputs = document.getElementById('stdin-box').value;
        pyodide.globals.set('__code', document.getElementById('code-editor').value);
        pyodide.globals.set('__inp', JSON.stringify(inputs === '' ? [] : inputs.split('\n')));
        const res = JSON.parse(await pyodide.runPythonAsync('__run(__code, __inp)'));
        outputEl.innerText = (res.out + (res.err ? (res.out && !res.out.endsWith('\n') ? '\n' : '') + 'Error: ' + res.err : '')) || "Code executed successfully (No Output).";
    } catch (error) {
        outputEl.innerText = "Error: " + error;
    }
}

const PY_HARNESS = [
    "import sys, io, builtins, json",
    "def __run(code, inp):",
    "    out = io.StringIO()",
    "    items = iter(json.loads(inp))",
    "    def fake_input(prompt=''):",
    "        try:",
    "            return next(items)",
    "        except StopIteration:",
    "            raise EOFError('input() ke liye jawab nahi mila')",
    "    steps = [0]",
    "    def tracer(frame, event, arg):",
    "        steps[0] += 1",
    "        if steps[0] > 400000:",
    "            raise TimeoutError('Code bahut der se chal raha hai (infinite loop?)')",
    "        return tracer",
    "    old_out, old_in = sys.stdout, builtins.input",
    "    sys.stdout = out",
    "    builtins.input = fake_input",
    "    err = None",
    "    try:",
    "        sys.settrace(tracer)",
    "        exec(compile(code, '<student>', 'exec'), {'__name__': '__main__'})",
    "    except BaseException as e:",
    "        err = type(e).__name__ + ': ' + str(e)",
    "    finally:",
    "        sys.settrace(None)",
    "        sys.stdout, builtins.input = old_out, old_in",
    "    return json.dumps({'out': out.getvalue(), 'err': err})"
].join('\n');
