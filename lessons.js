// Lesson page (theory, code, dynamic file name, modern copy API, next lesson)

function openTheory(n) {
    if (!isUnlocked(n, getDone(currentLevelName))) {
        alert(T("Pehle pichhle lesson ke saare tasks poore karein.", "Finish all tasks of the previous lesson first."));
        return;
    }
    currentLessonNum = n;
    const l = getLessons(currentLevelName)[n - 1];
    if (!l) return;
    const set = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    };
    set('theory-title', "Lesson " + n);
    set('theory-heading', l.t);
    set('theory-level-badge', currentLang + " - " + currentLevelName);
    set('theory-text', l.e);
    set('theory-code', l.c);
    set('theory-output', l.o);
    set('file-name', l.ext || "main.py");
    renderTasks(n);
    refreshNextBtn();
    switchTab('theory-screen');
    window.scrollTo(0, 0);
}

function refreshNextBtn() {
    const n = currentLessonNum;
    const passed = getDone(currentLevelName).includes(n);
    const lesson = getLessons(currentLevelName)[n - 1];
    const total = lesson ? lesson.tasks.length : 0;
    const btn = document.querySelector('.btn-next');
    if (!btn) return;
    btn.disabled = !passed;
    btn.innerText = !passed
        ? T("🔒 Pehle saare tasks poore karein (", "🔒 Finish all tasks (") + tasksDone(currentLevelName, n) + " / " + total + ")"
        : lessonNextLabel(n);
}

function lessonNextLabel(n) {
    return n >= totalLessonsInLevel ? "Finish Level 🎉" : T("Agla Lesson →", "Next Lesson →");
}

function goNext() {
    const n = currentLessonNum;
    if (!getDone(currentLevelName).includes(n)) return;
    if (n < totalLessonsInLevel) openTheory(n + 1);
    else openLevel(currentLevelName);
}

function copyCode(btn) {
    const codeText = document.getElementById('theory-code').innerText;
    const done = ok => {
        btn.innerText = ok ? "Copied ✓" : T("Copy nahi hua", "Copy failed");
        setTimeout(() => btn.innerText = "Copy", 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(codeText).then(() => done(true)).catch(() => fallbackCopyCode(codeText, done));
    } else {
        fallbackCopyCode(codeText, done);
    }
}

function fallbackCopyCode(text, done) {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    done(ok);
}
