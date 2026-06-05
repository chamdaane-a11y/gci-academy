/* =====================================================
   progress.js — suivi de l'évolution (localStorage)
===================================================== */
const Progress = (function () {
    const KEY = 'gci_academy_progress_v1';

    const RANKS = [
        { lvl: 1,  name: 'Apprenti' },
        { lvl: 3,  name: 'Initié' },
        { lvl: 5,  name: 'Analyste Junior' },
        { lvl: 8,  name: 'Data Explorer' },
        { lvl: 12, name: 'Data Scientist' },
        { lvl: 16, name: 'Expert' },
        { lvl: 20, name: 'Maître GCI' },
    ];

    const XP_PER_LEVEL = 100;   // 100 XP = 1 niveau

    function fresh() {
        return {
            name: "",
            xp: 0,
            completed: {},          // { lessonId: true }
            exercises: {},          // { exerciseId: true }
            streak: 0,
            lastActive: null,       // 'YYYY-MM-DD'
            createdAt: new Date().toISOString(),
        };
    }

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            return raw ? Object.assign(fresh(), JSON.parse(raw)) : fresh();
        } catch (e) { return fresh(); }
    }

    let state = load();

    function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

    function today() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function touchStreak() {
        const t = today();
        if (state.lastActive === t) return;
        if (!state.lastActive) { state.streak = 1; }
        else {
            const prev = new Date(state.lastActive);
            const diff = Math.round((new Date(t) - prev) / 86400000);
            state.streak = diff === 1 ? state.streak + 1 : 1;
        }
        state.lastActive = t;
        save();
    }

    function level() { return Math.floor(state.xp / XP_PER_LEVEL) + 1; }
    function xpInLevel() { return state.xp % XP_PER_LEVEL; }
    function rank() {
        const l = level();
        let r = RANKS[0].name;
        for (const x of RANKS) if (l >= x.lvl) r = x.name;
        return r;
    }

    function addXp(n) { state.xp += n; save(); }

    function isLessonDone(id) { return !!state.completed[id]; }
    function isExerciseDone(id) { return !!state.exercises[id]; }

    function completeExercise(id, xp) {
        if (state.exercises[id]) return false;   // déjà fait, pas de double XP
        state.exercises[id] = true;
        addXp(xp || 20);
        touchStreak();
        save();
        return true;
    }

    function completeLesson(id, xp) {
        if (state.completed[id]) return false;
        state.completed[id] = true;
        addXp(xp || 15);
        touchStreak();
        save();
        return true;
    }

    function setName(n) { state.name = String(n || '').slice(0, 24); save(); }

    function reset() { const n = state.name; state = fresh(); state.name = n; save(); }

    return {
        get state() { return state; },
        save, level, xpInLevel, rank, xpPerLevel: XP_PER_LEVEL,
        isLessonDone, isExerciseDone, completeExercise, completeLesson,
        touchStreak, setName, reset,
    };
})();
