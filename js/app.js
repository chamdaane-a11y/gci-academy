/* =====================================================
   app.js — moteur de l'interface GCI Academy
===================================================== */
const GCI = (function () {
    let pyBootPromise = null;

    /* ---------- utilitaires ---------- */
    const $ = (s, c = document) => c.querySelector(s);
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

    function moduleProgress(m) {
        const total = m.lessons.length;
        const done = m.lessons.filter(l => Progress.isLessonDone(l.id)).length;
        return { done, total, pct: total ? Math.round(done / total * 100) : 0 };
    }
    function moduleComplete(m) { const p = moduleProgress(m); return p.total > 0 && p.done === p.total; }

    function isModuleUnlocked(idx) {
        if (idx === 0) return true;
        return moduleComplete(CURRICULUM[idx - 1]);
    }

    /* ---------- header stats ---------- */
    function refreshStats() {
        const allLessons = CURRICULUM.reduce((n, m) => n + m.lessons.length, 0);
        const doneLessons = CURRICULUM.reduce((n, m) => n + m.lessons.filter(l => Progress.isLessonDone(l.id)).length, 0);
        $('#stat-streak').textContent = Progress.state.streak;
        $('#stat-done').textContent = doneLessons + '/' + allLessons;
        $('#stat-level').textContent = Progress.level();
        $('#stat-rank').textContent = Progress.rank();
        $('#stat-xp').textContent = Progress.state.xp;
    }

    /* ---------- sidebar ---------- */
    function renderNav() {
        const nav = $('#module-nav');
        nav.innerHTML = '';
        CURRICULUM.forEach((m, idx) => {
            const unlocked = isModuleUnlocked(idx);
            const p = moduleProgress(m);
            const link = el('div', 'module-link' + (unlocked ? '' : ' locked'));
            link.innerHTML = `
                <span class="m-icon">${unlocked ? m.icon : '🔒'}</span>
                <div class="m-name-wrap">
                    <span class="m-name">${m.title}</span>
                    <div class="m-bar"><span style="width:${p.pct}%"></span></div>
                </div>
                ${p.pct === 100 ? '<span class="m-check">✓</span>' : ''}`;
            if (unlocked) link.onclick = () => go('module:' + m.id);
            else link.onclick = () => toast('🔒', 'Module verrouillé', 'Termine le module précédent d\'abord.');
            nav.appendChild(link);
        });
    }

    /* ---------- routing ---------- */
    let current = 'dashboard';
    function go(route) {
        current = route;
        if (window.innerWidth <= 880) $('#sidebar').classList.remove('open');
        if (route === 'dashboard') renderDashboard();
        else if (route.startsWith('module:')) renderModule(route.slice(7));
        else if (route.startsWith('lesson:')) {
            const [, mid, li] = route.split(':');
            renderLesson(mid, parseInt(li, 10));
        }
        renderNav(); refreshStats();
        window.scrollTo(0, 0);
    }

    /* ---------- dashboard ---------- */
    function renderDashboard() {
        $('#crumb').innerHTML = 'Tableau de bord';
        const allLessons = CURRICULUM.reduce((n, m) => n + m.lessons.length, 0);
        const doneLessons = CURRICULUM.reduce((n, m) => n + m.lessons.filter(l => Progress.isLessonDone(l.id)).length, 0);
        const overall = allLessons ? Math.round(doneLessons / allLessons * 100) : 0;
        const xpInLvl = Progress.xpInLevel();

        const prenom = Progress.state.name || 'futur Data Scientist';
        const v = $('#view');
        v.innerHTML = `
            <div class="hero">
                <h1>Bienvenue, <span class="grad" id="hero-name" title="Cliquer pour modifier ton prénom" style="cursor:pointer">${escapeHtml(prenom)}</span> 👋</h1>
                <p>Ton parcours Data Science, basé sur le cours GCI de l'Université de Tokyo.
                   Chaque exercice te fait gagner de l'XP. Avance à ton rythme, mais avance chaque jour.</p>
            </div>
            <div class="cards">
                <div class="card"><div class="k">Niveau</div><div class="v">${Progress.level()} <small>${Progress.rank()}</small></div></div>
                <div class="card"><div class="k">XP</div><div class="v">${Progress.state.xp} <small>(+${Progress.xpPerLevel - xpInLvl} → niv. suiv.)</small></div></div>
                <div class="card"><div class="k">Série 🔥</div><div class="v">${Progress.state.streak} <small>j</small></div></div>
                <div class="card"><div class="k">Progression</div><div class="v">${overall}<small>%</small></div></div>
            </div>
            <div class="section-title">🗺️ Ton parcours</div>
            <div class="module-grid" id="dash-modules"></div>`;

        const grid = $('#dash-modules');
        CURRICULUM.forEach((m, idx) => {
            const unlocked = isModuleUnlocked(idx);
            const p = moduleProgress(m);
            const card = el('div', 'module-card' + (unlocked ? '' : ' locked'));
            card.innerHTML = `
                <div class="mc-top">
                    <div class="mc-icon">${unlocked ? m.icon : '🔒'}</div>
                    <div>
                        <div class="mc-num">Module ${idx}</div>
                        <div class="mc-title">${m.title}</div>
                    </div>
                </div>
                <div class="mc-desc">${m.desc}</div>
                <div class="mc-bar"><span style="width:${p.pct}%"></span></div>
                <div class="mc-foot"><span>${p.done}/${p.total} leçons</span><span>${p.pct}%</span></div>`;
            if (unlocked) card.onclick = () => go('module:' + m.id);
            else card.onclick = () => toast('🔒', 'Verrouillé', 'Termine le module précédent.');
            grid.appendChild(card);
        });

        const nameEl = $('#hero-name');
        if (nameEl) nameEl.onclick = () => askName(true);
    }

    /* ---------- demande du prénom ---------- */
    function askName(isEdit) {
        const ov = el('div', 'gci-modal');
        const current = Progress.state.name || '';
        ov.innerHTML = `
            <div class="gci-modal-box">
                <div class="crest">🎓</div>
                <h2>${isEdit ? 'Modifier ton prénom' : 'Bienvenue à GCI Academy'}</h2>
                <p>${isEdit ? 'Comment veux-tu qu\'on t\'appelle ?' : 'Avant de commencer, comment t\'appelles-tu ?'}</p>
                <input id="name-input" class="gci-input" placeholder="Ton prénom" maxlength="24" autocomplete="off">
                <button class="btn run" id="name-go" style="width:100%;justify-content:center;margin-top:14px">C'est parti 🚀</button>
            </div>`;
        document.body.appendChild(ov);
        const input = ov.querySelector('#name-input');
        input.value = current;
        const valider = () => {
            const v = input.value.trim() || 'Explorateur';
            Progress.setName(v);
            ov.remove();
            renderDashboard(); refreshStats();
            if (!isEdit) toast('👋', 'Bienvenue ' + v + ' !', 'Ton aventure commence.');
        };
        ov.querySelector('#name-go').onclick = valider;
        input.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
        if (isEdit) ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
        setTimeout(() => input.focus(), 120);
    }

    /* ---------- module view ---------- */
    function renderModule(mid) {
        const m = CURRICULUM.find(x => x.id === mid);
        const idx = CURRICULUM.indexOf(m);
        $('#crumb').innerHTML = `<b>Module ${idx}</b> · ${m.title}`;
        const p = moduleProgress(m);
        const v = $('#view');
        v.innerHTML = `
            <div class="lesson-head">
                <div class="eyebrow">${m.icon} Module ${idx} · ${p.done}/${p.total} terminées</div>
                <h1>${m.title}</h1>
                <p class="prose" style="color:var(--muted)">${m.desc}</p>
            </div>
            <div id="lesson-list"></div>`;
        const list = $('#lesson-list');
        m.lessons.forEach((l, i) => {
            const done = Progress.isLessonDone(l.id);
            const card = el('div', 'module-card');
            card.style.marginBottom = '12px';
            card.innerHTML = `
                <div class="mc-top">
                    <div class="mc-icon">${done ? '✅' : (l.icon || '📘')}</div>
                    <div>
                        <div class="mc-num">Leçon ${i + 1}</div>
                        <div class="mc-title">${l.title}</div>
                    </div>
                </div>
                <div class="mc-foot"><span>${(l.blocks.filter(b => b.type === 'exercise').length)} exercice(s)</span>
                    <span>${done ? '✓ terminé' : 'à faire'}</span></div>`;
            card.onclick = () => go('lesson:' + mid + ':' + i);
            list.appendChild(card);
        });
    }

    /* ---------- lesson view ---------- */
    function renderLesson(mid, li) {
        const m = CURRICULUM.find(x => x.id === mid);
        const idx = CURRICULUM.indexOf(m);
        const lesson = m.lessons[li];
        $('#crumb').innerHTML = `<b>${m.title}</b> · ${lesson.title}`;
        const v = $('#view');
        v.innerHTML = `
            <div class="lesson-head">
                <div class="eyebrow">${m.icon} Module ${idx} · Leçon ${li + 1}/${m.lessons.length}</div>
                <h1>${lesson.title}</h1>
            </div>
            <div id="blocks"></div>
            <div class="lesson-nav">
                <button class="btn ghost" id="nav-prev">← Précédent</button>
                <button class="btn run" id="nav-next">Suivant →</button>
            </div>`;

        const container = $('#blocks');
        lesson.blocks.forEach((b, bi) => container.appendChild(renderBlock(b, mid, li, bi)));

        // Si pas d'exercice, bouton "marquer comme lu"
        const hasEx = lesson.blocks.some(b => b.type === 'exercise');
        if (!hasEx && !Progress.isLessonDone(lesson.id)) {
            const done = el('button', 'btn check', '✓ Marquer cette leçon comme lue (+15 XP)');
            done.style.marginTop = '16px';
            done.onclick = () => {
                if (Progress.completeLesson(lesson.id, 15)) {
                    toast('📘', 'Leçon terminée', '+15 XP');
                    go('lesson:' + mid + ':' + li);
                }
            };
            container.appendChild(done);
        }

        // navigation
        $('#nav-prev').onclick = () => li > 0 ? go('lesson:' + mid + ':' + (li - 1)) : go('module:' + mid);
        $('#nav-next').onclick = () => {
            if (li < m.lessons.length - 1) go('lesson:' + mid + ':' + (li + 1));
            else { toast('🎉', 'Module avancé !', 'Retour au module'); go('module:' + mid); }
        };
    }

    function maybeCompleteLesson(mid, li) {
        const m = CURRICULUM.find(x => x.id === mid);
        const lesson = m.lessons[li];
        const exos = lesson.blocks.filter(b => b.type === 'exercise');
        if (exos.length && exos.every(e => Progress.isExerciseDone(e.id))) {
            if (Progress.completeLesson(lesson.id, 10)) {
                toast('🏅', 'Leçon maîtrisée !', '+10 XP bonus');
            }
        }
    }

    /* ---------- blocs ---------- */
    function renderBlock(b, mid, li, bi) {
        if (b.type === 'md') {
            return el('div', 'block prose', b.html);
        }
        if (b.type === 'demo') {
            return buildRunner({ code: b.code, packages: b.packages, label: b.label || 'exemple.py', mode: 'demo' });
        }
        if (b.type === 'exercise') {
            const wrap = el('div', 'block');
            wrap.appendChild(el('div', 'prose', `<div class="callout"><strong>👉 Exercice :</strong> ${b.prompt}</div>`));
            const runner = buildRunner({
                code: b.starter || '', packages: b.packages, label: 'exercice.py',
                mode: 'exercise', exercise: b, mid, li, bi,
            });
            wrap.appendChild(runner);
            return wrap;
        }
        return el('div');
    }

    /* ---------- runner DOM ---------- */
    function buildRunner(cfg) {
        const box = el('div', 'runner');
        const done = cfg.exercise && Progress.isExerciseDone(cfg.exercise.id);
        box.innerHTML = `
            <div class="runner-bar">
                <span class="label"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span> ${cfg.label}</span>
                <span class="label">${done ? '<span style="color:var(--green)">✓ réussi</span>' : 'Python'}</span>
            </div>`;
        const ta = el('textarea');
        ta.value = cfg.code;
        ta.spellcheck = false;
        ta.rows = Math.min(18, Math.max(4, (cfg.code.match(/\n/g) || []).length + 2));
        ta.addEventListener('keydown', e => {
            if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 4; }
        });
        box.appendChild(ta);

        const actions = el('div', 'runner-actions');
        const runBtn = el('button', 'btn run', '▶ Exécuter');
        actions.appendChild(runBtn);

        const output = el('div', 'runner-output');
        const verdict = el('div', 'verdict');

        runBtn.onclick = async () => {
            await ensurePy(runBtn);
            runBtn.disabled = true; runBtn.innerHTML = '⏳ Exécution…';
            const res = await PyRunner.run(ta.value, { packages: cfg.packages });
            output.classList.add('show');
            output.innerHTML = res.error
                ? `<span class="err">${escapeHtml(res.error)}</span>`
                : escapeHtml(res.output || '(aucune sortie — utilise print() pour afficher)');
            if (res.image) { const img = el('img'); img.src = 'data:image/png;base64,' + res.image; output.appendChild(img); }
            runBtn.disabled = false; runBtn.innerHTML = '▶ Exécuter';
        };

        if (cfg.mode === 'exercise') {
            const checkBtn = el('button', 'btn check', '✓ Valider');
            const solBtn = el('button', 'btn ghost', '💡 Solution');
            actions.appendChild(checkBtn); actions.appendChild(solBtn);

            checkBtn.onclick = async () => {
                await ensurePy(checkBtn);
                checkBtn.disabled = true; checkBtn.innerHTML = '⏳…';
                const res = await PyRunner.check(ta.value, cfg.exercise.test, { packages: cfg.packages });
                verdict.classList.add('show');
                if (res.passed) {
                    verdict.className = 'verdict show ok';
                    verdict.innerHTML = '✅ Bravo, c\'est correct !';
                    const first = Progress.completeExercise(cfg.exercise.id, cfg.exercise.xp || 20);
                    if (first) { toast('⭐', 'Exercice réussi !', '+' + (cfg.exercise.xp || 20) + ' XP'); maybeCompleteLesson(cfg.mid, cfg.li); refreshStats(); renderNav(); }
                } else {
                    verdict.className = 'verdict show ko';
                    verdict.innerHTML = '❌ Pas encore. ' + escapeHtml(res.message || 'Réessaie.') +
                        (res.output ? `<br><span style="color:var(--muted)">Sortie : ${escapeHtml(res.output)}</span>` : '');
                }
                checkBtn.disabled = false; checkBtn.innerHTML = '✓ Valider';
            };
            solBtn.onclick = () => {
                if (cfg.exercise.solution) { ta.value = cfg.exercise.solution; toast('💡', 'Solution affichée', 'Lis-la, comprends-la, puis Valide.'); }
            };
        }

        box.appendChild(actions);
        box.appendChild(output);
        box.appendChild(verdict);
        return box;
    }

    async function ensurePy(btn) {
        if (PyRunner.isReady()) return;
        const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '⏳ Python charge…';
        await pyBootPromise;
        btn.disabled = false; btn.innerHTML = old;
    }

    function escapeHtml(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

    /* ---------- toast ---------- */
    function toast(ic, title, sub) {
        const t = el('div', 'toast', `<span class="t-ic">${ic}</span><div><div class="t-title">${title}</div><div class="t-sub">${sub || ''}</div></div>`);
        $('#toast-wrap').appendChild(t);
        setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(40px)'; t.style.transition = '.4s'; setTimeout(() => t.remove(), 400); }, 3200);
    }

    function toggleMenu() { $('#sidebar').classList.toggle('open'); }

    /* ---------- boot ---------- */
    function init() {
        Progress.touchStreak();
        renderNav(); refreshStats(); renderDashboard();

        // Première visite : on demande le prénom (personnalisé par utilisateur)
        if (!Progress.state.name) setTimeout(() => askName(false), 600);

        // On masque l'écran d'accueil vite : on peut déjà lire les modules 0 & 1 (sans Python).
        const bar = $('#boot-bar'), msg = $('#boot-msg');
        setTimeout(() => $('#boot').classList.add('hide'), 1100);

        // Pyodide se charge en arrière-plan ; les boutons "Exécuter" l'attendront si besoin.
        pyBootPromise = PyRunner.boot((pct, m) => { if (bar) bar.style.width = pct + '%'; if (msg && m) msg.textContent = m; })
            .then(() => { toast('🐍', 'Python est prêt', 'Tu peux exécuter du code !'); })
            .catch(err => {
                toast('⚠️', 'Python indisponible', 'Vérifie ta connexion. Tu peux lire les leçons.');
                console.error(err);
            });
    }

    return { init, go, toggleMenu, toast, resetProgress: () => { if (confirm('Réinitialiser toute ta progression ?')) { Progress.reset(); go('dashboard'); } } };
})();

document.addEventListener('DOMContentLoaded', GCI.init);
