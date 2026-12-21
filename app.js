// App ki global state aur start hone par chalne wala code

let currentLang = "Python";
let currentLessonNum = 1;
let currentLevelName = "Basic";
let totalLessonsInLevel = 20;

// App Start Hone Par
window.addEventListener('DOMContentLoaded', () => {
    initPyodide();
    checkApiKey();
    const dark = localStorage.getItem('theme') === 'dark';
    document.getElementById('dark-toggle').checked = dark;
    setTheme(dark);
    if (typeof initAccountSystem === 'function') initAccountSystem();
    applyLanguage();
    updateHomeProgress();
});
