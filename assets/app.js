(() => {
  const initialCourses = [
    { id:'cognition-logic', title:'认知学院：逻辑学与清晰思考', category:'认知学院', level:'零基础', instructor:'明澈', rating:4.9, students:1260, duration:'18 小时', price:89, oldPrice:129, icon:'◌', colors:['#1f2937','#8b5cf6'], desc:'学习概念、判断、推理与常见谬误，建立独立思考和辨别真伪的基础能力。', lessons:['课程介绍：为什么要训练认知','概念、定义与分类','判断、推理与论证结构','常见逻辑谬误识别','结课项目：拆解一篇观点文章'] },
    { id:'mind-buddhism', title:'心智学院：佛学基础与内在训练', category:'心智学院', level:'零基础', instructor:'觉行', rating:4.9, students:1538, duration:'24 小时', price:99, oldPrice:149, icon:'✦', colors:['#3f2a56','#c4a35a'], desc:'从四圣谛、八正道、缘起与正念入门，把佛学智慧转化为日常可练习的方法。', lessons:['佛学不是迷信：学习地图','四圣谛与人生问题','缘起、无常与自我观察','正念、呼吸与情绪稳定','结课练习：建立每日觉察记录'] },
    { id:'life-physiology', title:'生命学院：生理学、睡眠与身体管理', category:'生命学院', level:'初级', instructor:'林安', rating:4.8, students:842, duration:'20 小时', price:89, oldPrice:129, icon:'◎', colors:['#064e3b','#34d399'], desc:'理解身体系统、压力反应、睡眠与能量管理，让学习和修行建立在健康基础上。', lessons:['人体系统总览','神经系统与压力反应','睡眠、饮食与能量','运动与恢复的基本原则','结课项目：个人身体管理方案'] },
    { id:'philosophy-east-west', title:'哲学学院：佛教哲学与西方哲学入门', category:'哲学学院', level:'初级', instructor:'许知远', rating:4.8, students:976, duration:'30 小时', price:119, oldPrice:169, icon:'◇', colors:['#111827','#64748b'], desc:'比较东方智慧与西方哲学传统，学习关于存在、知识、伦理和自由的核心问题。', lessons:['哲学在问什么','佛教哲学的核心问题','苏格拉底、柏拉图与亚里士多德','伦理学与人生选择','结课项目：写一篇人生问题哲学短论'] },
    { id:'science-math', title:'科学学院：数学基础与科学方法', category:'科学学院', level:'零基础', instructor:'陈数', rating:4.7, students:689, duration:'28 小时', price:109, oldPrice:159, icon:'∑', colors:['#0f3d5e','#38bdf8'], desc:'学习数学思维、概率、模型和科学方法，用理性工具理解世界。', lessons:['数学为什么是思维工具','数、比例与函数直觉','概率与不确定性','模型、实验与证据','结课项目：用模型解释一个现实问题'] },
    { id:'psychology-emotion', title:'心智学院：心理学与情绪管理', category:'心智学院', level:'初级', instructor:'沈宁', rating:4.9, students:1104, duration:'22 小时', price:99, oldPrice:139, icon:'☉', colors:['#5b2148','#f472b6'], desc:'结合现代心理学与正念练习，理解情绪、习惯、关系和自我叙事。', lessons:['心理学的基本视角','情绪从哪里来','习惯、奖励与改变','关系中的投射与沟通','结课练习：情绪觉察与行动计划'] }
  ];
  const state = {
    user: JSON.parse(localStorage.getItem('wuwei_academy_user') || 'null'),
    courses: JSON.parse(localStorage.getItem('wuwei_academy_courses') || 'null') || initialCourses,
    enrollments: JSON.parse(localStorage.getItem('wuwei_academy_enrollments') || '{}'),
    progress: JSON.parse(localStorage.getItem('wuwei_academy_progress') || '{}'),
    query: '',
    filters: { category:'全部', level:'全部' }
  };

  const save = () => {
    localStorage.setItem('wuwei_academy_courses', JSON.stringify(state.courses));
    localStorage.setItem('wuwei_academy_enrollments', JSON.stringify(state.enrollments));
    localStorage.setItem('wuwei_academy_progress', JSON.stringify(state.progress));
    if (state.user) localStorage.setItem('wuwei_academy_user', JSON.stringify(state.user)); else localStorage.removeItem('wuwei_academy_user');
  };
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = (v='') => String(v).replace(/[&<>'"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]));
  const route = () => location.hash.replace(/^#\/?/, '') || 'home';
  const money = n => new Intl.NumberFormat('zh-CN',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);

  function toast(message){
    const root=$('#toast-root'); const el=document.createElement('div'); el.className='toast'; el.textContent=message; root.appendChild(el); setTimeout(()=>el.remove(),2600);
  }
  function go(path){ location.hash = '#/'+path; }

  function header(active=''){
    return `<header class="header"><div class="container nav">
      <a class="logo" href="#/home"><span class="logo-mark">无</span><span>无畏 Academy</span></a>
      <nav class="nav-links">
        <a class="${active==='home'?'active':''}" href="#/home">首页</a>
        <a class="${active==='courses'?'active':''}" href="#/courses">全部课程</a>
        <a href="#/business">学习小组</a>
      </nav>
      <div class="nav-spacer"></div>
      <form class="search-mini" id="global-search"><input aria-label="搜索课程" placeholder="搜索佛学、哲学、心理学、数学" value="${esc(state.query)}"><span class="search-icon">⌕</span></form>
      ${state.user ? `<button class="btn btn-ghost btn-sm" data-go="dashboard">我的学习</button><button class="btn btn-primary btn-sm" id="user-menu">${esc(state.user.name)}</button>` : `<button class="btn btn-ghost btn-sm" data-modal="login">登录</button><button class="btn btn-primary btn-sm" data-modal="register">免费注册</button>`}
      <button class="btn btn-ghost btn-sm mobile-menu" data-go="courses">课程</button>
    </div></header>`;
  }
  function footer(){ return `<footer class="footer"><div class="container footer-grid">
    <div><div class="logo"><span class="logo-mark">无</span><span>无畏 Academy</span></div><p>以佛学智慧为根基，融合哲学、心理学、生理学、数学与现代科学的终身学习学院。</p></div>
    <div><h4>学习</h4><a href="#/courses">课程目录</a><a href="#/dashboard">学习中心</a><a href="#/business">学习小组</a></div>
    <div><h4>支持</h4><a href="javascript:void(0)">帮助中心</a><a href="javascript:void(0)">退款政策</a><a href="javascript:void(0)">联系我们</a></div>
    <div><h4>法律</h4><a href="javascript:void(0)">用户协议</a><a href="javascript:void(0)">隐私政策</a><a href="javascript:void(0)">Cookie 设置</a></div>
  </div></footer>`; }

  function courseCard(c, showProgress=false){
    const done = (state.progress[c.id] || []).length;
    const pct = Math.round(done / c.lessons.length * 100);
    return `<article class="course-card">
      <a href="#/course/${c.id}" class="course-cover" style="--c1:${c.colors[0]};--c2:${c.colors[1]}"><span class="badge">${esc(c.category)} · ${esc(c.level)}</span><span class="cover-icon">${c.icon}</span></a>
      <div class="course-body"><h3><a href="#/course/${c.id}">${esc(c.title)}</a></h3><p>${esc(c.desc)}</p>
        <div class="meta"><span>${esc(c.instructor)}</span><span class="rating">★ ${c.rating}</span><span>${c.students.toLocaleString()} 人学习</span></div>
        ${showProgress ? `<div style="margin-top:16px"><div style="display:flex;justify-content:space-between;font-size:12px;color:#667085"><span>学习进度</span><strong>${pct}%</strong></div><div class="progress"><span style="width:${pct}%"></span></div></div>` : ''}
        <div class="course-foot"><div><span class="price">${money(c.price)}</span><span class="old-price">${money(c.oldPrice)}</span></div>
        ${showProgress ? `<button class="btn btn-primary btn-sm" data-learn="${c.id}">继续学习</button>` : `<button class="btn btn-secondary btn-sm" data-course="${c.id}">查看课程</button>`}</div>
      </div></article>`;
  }

  function home(){
    return `${header('home')}
    <main><section class="hero"><div class="container hero-grid"><div>
      <span class="eyebrow">✦ 现代博雅学习 · 东方智慧 × 现代科学</span>
      <h1>探索生命，理解世界，<br>成为<span>真正的自己</span></h1>
      <p>以佛学智慧为根基，系统学习哲学、心理学、生理学、数学与科学方法，建立清晰认知与稳定内在力量。</p>
      <div class="hero-actions"><button class="btn btn-primary" data-go="courses">开始探索课程 →</button><button class="btn btn-ghost" data-modal="register">免费创建账号</button></div>
      <div class="trust-row"><span>系统课程</span><span>练习与作业</span><span>证书与学习小组</span></div>
    </div><div class="hero-card"><div class="hero-video"><button class="play" aria-label="播放演示" id="demo-play">▶</button></div><div class="hero-card-info"><div class="avatar">无</div><div><strong>佛学基础与内在训练</strong><small>觉行 · 心智学院导师</small></div><div class="nav-spacer"></div><span class="rating">★ 4.9</span></div></div></div></section>
    <section class="stats"><div class="container stats-grid"><div class="stat"><strong>6,800+</strong><span>学习者</span></div><div class="stat"><strong>94%</strong><span>学习者推荐率</span></div><div class="stat"><strong>36</strong><span>系统课程</span></div><div class="stat"><strong>12</strong><span>学习社群</span></div></div></section>
    <section class="section"><div class="container"><div class="section-head"><div><h2>五大学院体系</h2><p>从认知、心智、生命、哲学和科学建立完整知识地图</p></div><button class="btn btn-ghost btn-sm" data-go="courses">查看全部</button></div>
      <div class="categories">${[['◌','认知学院'],['✦','心智学院'],['◎','生命学院'],['◇','哲学学院'],['∑','科学学院']].map(x=>`<button class="category" data-category="${x[1]}"><span class="icon">${x[0]}</span><strong>${x[1]}</strong></button>`).join('')}</div>
    </div></section>
    <section class="section" style="padding-top:0"><div class="container"><div class="section-head"><div><h2>推荐入门课程</h2><p>围绕真实人生问题设计，包含练习、作业与证书</p></div></div><div class="course-grid">${state.courses.slice(0,6).map(c=>courseCard(c)).join('')}</div></div></section>
    <section class="section" style="padding-top:0"><div class="container"><div class="feature-band"><div><h2>建立面向一生的学习体系</h2><p>从佛学智慧出发，连接哲学思辨、心理训练、身体管理与科学方法。</p><button class="btn btn-primary" data-go="business">加入学习小组</button></div><div class="feature-list"><div class="feature-item"><strong>系统课程路径</strong><br><small>从入门到进阶逐步学习</small></div><div class="feature-item"><strong>学习进度记录</strong><br><small>课程、作业与反思记录</small></div><div class="feature-item"><strong>每日练习体系</strong><br><small>把知识转化为生活实践</small></div><div class="feature-item"><strong>结课证书</strong><br><small>记录长期学习成果</small></div></div></div></div></section></main>${footer()}`;
  }

  function courses(){
    const categories=['全部',...new Set(state.courses.map(c=>c.category))];
    const filtered=state.courses.filter(c=>(state.filters.category==='全部'||c.category===state.filters.category)&&(state.filters.level==='全部'||c.level===state.filters.level)&&(!state.query||`${c.title} ${c.desc} ${c.instructor}`.toLowerCase().includes(state.query.toLowerCase())));
    return `${header('courses')}<section class="page-head"><div class="container"><h1>探索课程</h1><p>从五大学院中选择适合你的系统课程</p></div></section><main class="container catalog-layout">
      <aside class="filters"><h3>筛选课程</h3><div class="filter-group"><label for="catalog-q">关键词</label><input class="input" id="catalog-q" placeholder="例如：佛学、逻辑、情绪、数学" value="${esc(state.query)}"></div>
      <div class="filter-group"><strong>方向</strong>${categories.map(cat=>`<label><input type="radio" name="cat" value="${esc(cat)}" ${state.filters.category===cat?'checked':''}> ${esc(cat)}</label>`).join('')}</div>
      <div class="filter-group"><label for="level">难度</label><select id="level"><option>全部</option><option ${state.filters.level==='零基础'?'selected':''}>零基础</option><option ${state.filters.level==='初级'?'selected':''}>初级</option><option ${state.filters.level==='进阶'?'selected':''}>进阶</option></select></div></aside>
      <section><div class="section-head"><div><h2>${filtered.length} 门课程</h2><p>支持练习作业、学习进度和结课证书</p></div></div>${filtered.length?`<div class="course-grid">${filtered.map(c=>courseCard(c)).join('')}</div>`:`<div class="panel empty">没有找到匹配课程，请调整筛选条件。</div>`}</section></main>${footer()}`;
  }

  function detail(id){
    const c=state.courses.find(x=>x.id===id); if(!c) return notFound();
    const enrolled=!!state.enrollments[id];
    return `${header()}<main class="course-detail"><div class="container detail-grid"><section class="detail-main"><span class="badge" style="background:var(--brand-soft);color:var(--brand-dark)">${esc(c.category)} · ${esc(c.level)}</span><h1>${esc(c.title)}</h1><p class="lead">${esc(c.desc)}</p><div class="meta" style="font-size:14px"><span>讲师：<strong>${esc(c.instructor)}</strong></span><span class="rating">★ ${c.rating}</span><span>${c.students.toLocaleString()} 名学员</span><span>${esc(c.duration)}</span></div>
      <div class="panel" style="margin-top:28px"><h2>你将学到什么</h2><ul class="list-check"><li>围绕真实业务场景建立可复用的方法</li><li>完成一个可放入作品集的结课项目</li><li>通过章节测验和讲师反馈验证掌握程度</li><li>获得带唯一编号的电子结课证书</li></ul></div>
      <div class="panel syllabus"><h2>课程大纲</h2>${c.lessons.map((l,i)=>`<div class="syllabus-row"><span><strong>${String(i+1).padStart(2,'0')}</strong>　${esc(l)}</span><small>${i===0?'12 分钟':'35–60 分钟'}</small></div>`).join('')}</div>
      <div class="panel" style="margin-top:24px"><h2>讲师介绍</h2><div class="hero-card-info"><div class="avatar">${esc(c.instructor[0])}</div><div><strong>${esc(c.instructor)}</strong><small>${esc(c.category)} 实战导师 · 课程评分 ${c.rating}</small></div></div><p style="color:#667085">课程围绕真实人生问题设计，强调理解、练习与长期应用，而不仅是观看视频。</p></div>
      </section><aside><div class="detail-card"><div class="detail-cover">${c.icon}</div><div class="detail-price">${money(c.price)} <span class="old-price">${money(c.oldPrice)}</span></div><button class="btn btn-primary" style="width:100%" ${enrolled?`data-learn="${c.id}"`:`data-buy="${c.id}"`}>${enrolled?'继续学习':'立即报名'}</button><button class="btn btn-ghost" style="width:100%;margin-top:10px" data-preview="${c.id}">试看第一课</button><div class="divider"></div><strong>课程包含</strong><ul class="list-check"><li>${esc(c.duration)} 视频与练习</li><li>${c.lessons.length} 个学习单元</li><li>项目作业与评分</li><li>永久课程访问</li><li>电子证书</li></ul><small style="color:#667085">付款由 Stripe 安全处理。此演示版本不会真实扣款。</small></div></aside></div></main>${footer()}`;
  }

  function dashboard(){
    if(!state.user) return requireLogin('dashboard');
    const enrolled=state.courses.filter(c=>state.enrollments[c.id]);
    const totalDone=enrolled.reduce((n,c)=>n+(state.progress[c.id]||[]).length,0);
    return `${header()}<section class="page-head"><div class="container"><h1>你好，${esc(state.user.name)}</h1><p>继续你的学习计划，保持每周进步。</p></div></section><main class="container dashboard"><div class="kpis"><div class="kpi"><small>已报名课程</small><strong>${enrolled.length}</strong></div><div class="kpi"><small>已完成课时</small><strong>${totalDone}</strong></div><div class="kpi"><small>获得证书</small><strong>${enrolled.filter(c=>(state.progress[c.id]||[]).length===c.lessons.length).length}</strong></div></div><div class="dashboard-grid"><section><div class="section-head"><div><h2>我的课程</h2><p>进度会自动保存在当前浏览器</p></div></div>${enrolled.length?`<div class="course-grid" style="grid-template-columns:repeat(2,1fr)">${enrolled.map(c=>courseCard(c,true)).join('')}</div>`:`<div class="panel empty"><h3>还没有报名课程</h3><p>从一门课程开始，完成你的第一个系统课程。</p><button class="btn btn-primary" data-go="courses">探索课程</button></div>`}</section><aside><div class="panel"><h3>本周学习目标</h3><p style="color:#667085">完成 3 个课时</p><div class="progress"><span style="width:${Math.min(100,totalDone*33)}%"></span></div><div class="divider"></div><h3>快捷入口</h3><button class="btn btn-ghost" style="width:100%;margin:5px 0" data-go="courses">探索新课程</button><button class="btn btn-ghost" style="width:100%;margin:5px 0" data-go="admin">运营后台演示</button><button class="btn btn-danger" style="width:100%;margin-top:15px" id="logout">退出登录</button></div></aside></div></main>${footer()}`;
  }

  function learn(id, index=0){
    if(!state.user) return requireLogin(`learn/${id}/0`);
    const c=state.courses.find(x=>x.id===id); if(!c) return notFound();
    if(!state.enrollments[id]) { setTimeout(()=>showBuy(c),0); return detail(id); }
    index=Math.max(0,Math.min(Number(index)||0,c.lessons.length-1));
    const done=state.progress[id]||[];
    return `${header()}<main class="learning-shell"><aside class="lesson-sidebar"><h2>${esc(c.title)}</h2><div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>课程进度</span><strong>${Math.round(done.length/c.lessons.length*100)}%</strong></div><div class="progress"><span style="width:${done.length/c.lessons.length*100}%"></span></div></div>${c.lessons.map((l,i)=>`<button class="lesson-row ${i===index?'active':''} ${done.includes(i)?'done':''}" data-lesson="${id}:${i}"><span>${done.includes(i)?'':String(i+1).padStart(2,'0')}</span><span>${esc(l)}</span></button>`).join('')}</aside><section class="lesson-main"><div class="video-player"><button class="play" id="lesson-play">▶</button></div><article class="lesson-content"><span class="badge" style="background:var(--brand-soft);color:var(--brand-dark)">第 ${index+1} 课</span><h1>${esc(c.lessons[index])}</h1><p style="color:#667085">这一课是演示内容。正式接入后，这里由 Cloudflare Stream 播放视频，并由 Supabase 保存学习进度。</p><div class="panel"><h3>本课任务</h3><ul class="list-check"><li>观看核心讲解视频</li><li>完成课后练习</li><li>记录一个可应用到生活中的觉察点</li></ul></div><div class="lesson-nav"><button class="btn btn-ghost" data-prev="${id}:${index}" ${index===0?'disabled':''}>← 上一课</button><button class="btn btn-primary" data-complete="${id}:${index}">${done.includes(index)?'已完成，继续下一课':'标记完成并继续 →'}</button></div></article></section></main>`;
  }

  function business(){
    return `${header()}<section class="hero"><div class="container hero-grid"><div><span class="eyebrow">学习小组与机构合作</span><h1>把学习变成<span>长期的内在成长</span></h1><p>为学习小组、机构或企业分配课程，建立共同学习路径，并查看进度、作业和证书。</p><div class="hero-actions"><button class="btn btn-primary" data-modal="business">咨询合作方案</button><button class="btn btn-ghost" data-go="courses">浏览课程体系</button></div></div><div class="panel"><h2>小组学习功能</h2><ul class="list-check"><li>批量开通学员账号</li><li>班级、小组与学习路径</li><li>学习进度与作业记录</li><li>小组结课证书</li><li>年度学习计划与名额管理</li></ul></div></div></section><section class="section"><div class="container"><div class="section-head"><div><h2>从一个学习小组开始</h2><p>第一版支持手动或 CSV 分配账号，适合线下社群、机构课程和企业内训。</p></div></div><div class="course-grid"><div class="panel"><h3>小组版</h3><p>10–100 人</p><div class="detail-price">€249/月起</div><button class="btn btn-primary" data-modal="business">联系销售</button></div><div class="panel"><h3>机构版</h3><p>100 人以上</p><div class="detail-price">定制报价</div><button class="btn btn-primary" data-modal="business">联系销售</button></div><div class="panel"><h3>定制课程</h3><p>专属内容和学习评估</p><div class="detail-price">按项目报价</div><button class="btn btn-primary" data-modal="business">联系销售</button></div></div></div></section>${footer()}`;
  }

  function admin(){
    if(!state.user) return requireLogin('admin');
    return `${header()}<main class="admin-layout"><aside class="admin-side"><h2>运营后台</h2><button class="active">数据概览</button><button>课程管理</button><button>学员管理</button><button>订单退款</button><button>企业客户</button><button>内容审核</button></aside><section class="admin-main"><div class="section-head"><div><h2>运营数据概览</h2><p>演示数据，用于验证后台信息结构</p></div><button class="btn btn-primary" data-modal="course">+ 新建课程</button></div><div class="kpis"><div class="kpi"><small>本月收入</small><strong>€12,480</strong></div><div class="kpi"><small>活跃学员</small><strong>1,284</strong></div><div class="kpi"><small>平均完成率</small><strong>68%</strong></div></div><div class="panel"><div class="section-head"><div><h2 style="font-size:22px">课程管理</h2><p>${state.courses.length} 门课程</p></div></div><div class="table-wrap"><table><thead><tr><th>课程</th><th>分类</th><th>讲师</th><th>价格</th><th>学员</th><th>状态</th><th>操作</th></tr></thead><tbody>${state.courses.map(c=>`<tr><td><strong>${esc(c.title)}</strong></td><td>${esc(c.category)}</td><td>${esc(c.instructor)}</td><td>${money(c.price)}</td><td>${c.students}</td><td><span class="badge" style="background:#eaf8f1;color:#16704b">已发布</span></td><td><button class="btn btn-ghost btn-sm" data-course="${c.id}">查看</button></td></tr>`).join('')}</tbody></table></div></div><div class="panel" style="margin-top:22px"><h2 style="font-size:22px">基础设施状态</h2><div class="table-wrap"><table><thead><tr><th>服务</th><th>用途</th><th>演示状态</th><th>生产接入</th></tr></thead><tbody><tr><td>Cloudflare</td><td>部署、CDN、Stream</td><td>静态本地模式</td><td>需要账号密钥</td></tr><tr><td>Supabase Pro</td><td>登录、数据库、进度</td><td>localStorage 模拟</td><td>需要项目 URL/Key</td></tr><tr><td>Stripe</td><td>支付与退款</td><td>模拟支付</td><td>需要商户账号</td></tr><tr><td>Resend</td><td>交易邮件</td><td>界面提示</td><td>需要域名验证/API Key</td></tr></tbody></table></div></div></section></main>`;
  }

  function notFound(){ return `${header()}<main class="container section"><div class="panel empty"><h1>页面不存在</h1><button class="btn btn-primary" data-go="home">返回首页</button></div></main>${footer()}`; }
  function requireLogin(next){ setTimeout(()=>showAuth('login',next),0); return `${header()}<main class="container section"><div class="panel empty"><h2>请先登录</h2><p>登录后即可进入学习中心。</p><button class="btn btn-primary" data-modal="login" data-next="${esc(next)}">登录</button></div></main>${footer()}`; }

  function modal(html){ const el=document.createElement('div'); el.className='modal-backdrop'; el.innerHTML=`<div class="modal">${html}</div>`; document.body.appendChild(el); el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-close]')) el.remove();}); return el; }
  function showAuth(type='login',next='dashboard'){
    const isLogin=type==='login'; const el=modal(`<button class="btn btn-ghost btn-sm" data-close style="float:right">✕</button><h2>${isLogin?'欢迎回来':'创建免费账号'}</h2><p class="muted">演示账号会保存在当前浏览器，不会发送到服务器。</p><form id="auth-form"><div class="form-field"><label>姓名</label><input class="input" name="name" value="${isLogin?'Paco':''}" required></div><div class="form-field" style="margin-top:12px"><label>邮箱</label><input class="input" type="email" name="email" value="${isLogin?'demo@example.com':''}" required></div><div class="form-field" style="margin-top:12px"><label>密码</label><input class="input" type="password" name="password" value="demo1234" required minlength="6"></div><button class="btn btn-primary" style="width:100%;margin-top:18px">${isLogin?'登录':'注册并登录'}</button></form><div class="divider"></div><p class="muted">正式版本由 Supabase Auth 处理邮箱验证、密码重置和第三方登录。</p>`);
    $('#auth-form',el).addEventListener('submit',e=>{e.preventDefault(); const f=new FormData(e.currentTarget); state.user={name:f.get('name'),email:f.get('email')}; save(); el.remove(); toast(isLogin?'登录成功':'账号创建成功'); go(next);});
  }
  function showBuy(c){
    if(!state.user){showAuth('register',`course/${c.id}`);return;}
    const el=modal(`<button class="btn btn-ghost btn-sm" data-close style="float:right">✕</button><h2>确认报名</h2><p class="muted">${esc(c.title)}</p><div class="divider"></div><div style="display:flex;justify-content:space-between"><span>课程价格</span><strong>${money(c.price)}</strong></div><div class="form-field" style="margin-top:16px"><label>优惠码</label><input class="input" id="coupon" placeholder="输入 DEMO10 可减 10%"></div><div id="discount" style="color:var(--success);font-size:13px;margin-top:7px"></div><button class="btn btn-primary" id="checkout" style="width:100%;margin-top:20px">模拟 Stripe 支付</button><p class="muted">此演示不会产生真实交易。生产版本由 Worker 创建 Stripe Checkout Session。</p>`);
    let final=c.price; $('#coupon',el).addEventListener('input',e=>{final=e.target.value.trim().toUpperCase()==='DEMO10'?Math.round(c.price*.9):c.price; $('#discount',el).textContent=final<c.price?`已减免 ${money(c.price-final)}，应付 ${money(final)}`:'';});
    $('#checkout',el).addEventListener('click',()=>{state.enrollments[c.id]={paid:final,at:new Date().toISOString()}; state.progress[c.id]=state.progress[c.id]||[]; save(); el.remove(); toast('报名成功，课程已加入学习中心'); go(`learn/${c.id}/0`);});
  }
  function showBusiness(){
    const el=modal(`<button class="btn btn-ghost btn-sm" data-close style="float:right">✕</button><h2>加入学习小组</h2><p class="muted">提交后，正式版本会通过 Resend 发送通知邮件。</p><form id="biz-form"><div class="form-field"><label>姓名</label><input class="input" required></div><div class="form-field" style="margin-top:12px"><label>工作邮箱</label><input class="input" type="email" required></div><div class="form-field" style="margin-top:12px"><label>团队人数</label><select class="input"><option>20 人以下</option><option>10–100 人</option><option>100–500 人</option><option>500 人以上</option></select></div><button class="btn btn-primary" style="width:100%;margin-top:18px">提交需求</button></form>`); $('#biz-form',el).addEventListener('submit',e=>{e.preventDefault();el.remove();toast('需求已记录（演示模式）');});
  }
  function showCourseForm(){
    const el=modal(`<button class="btn btn-ghost btn-sm" data-close style="float:right">✕</button><h2>新建课程</h2><p class="muted">课程会保存在当前浏览器。</p><form id="course-form" class="form-grid"><div class="form-field full"><label>课程名称</label><input class="input" name="title" required></div><div class="form-field"><label>分类</label><input class="input" name="category" value="心智学院" required></div><div class="form-field"><label>讲师</label><input class="input" name="instructor" required></div><div class="form-field"><label>价格（欧元）</label><input class="input" type="number" name="price" value="99" min="0" required></div><div class="form-field"><label>难度</label><select class="input" name="level"><option>零基础</option><option>初级</option><option>进阶</option></select></div><div class="form-field full"><label>课程简介</label><textarea class="input" name="desc" required></textarea></div><button class="btn btn-primary full" style="grid-column:1/-1">创建并发布</button></form>`);
    $('#course-form',el).addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));const id=`course-${Date.now()}`;state.courses.unshift({id,title:f.title,category:f.category,instructor:f.instructor,price:Number(f.price),oldPrice:Number(f.price)+40,level:f.level,desc:f.desc,rating:5,students:0,duration:'10 小时',icon:'✦',colors:['#263b7b','#6a80e8'],lessons:['课程介绍','核心方法','实战练习','结课项目']});save();el.remove();toast('课程已创建');render();});
  }

  function render(){
    const r=route().split('/'); let html;
    if(r[0]==='home') html=home(); else if(r[0]==='courses') html=courses(); else if(r[0]==='course') html=detail(r[1]); else if(r[0]==='dashboard') html=dashboard(); else if(r[0]==='learn') html=learn(r[1],r[2]); else if(r[0]==='business') html=business(); else if(r[0]==='admin') html=admin(); else html=notFound();
    $('#app').innerHTML=html; window.scrollTo(0,0); bind();
  }

  function bind(){
    $$('[data-go]').forEach(el=>el.onclick=()=>go(el.dataset.go));
    $$('[data-course]').forEach(el=>el.onclick=()=>go(`course/${el.dataset.course}`));
    $$('[data-learn]').forEach(el=>el.onclick=()=>go(`learn/${el.dataset.learn}/0`));
    $$('[data-buy]').forEach(el=>el.onclick=()=>showBuy(state.courses.find(c=>c.id===el.dataset.buy)));
    $$('[data-preview]').forEach(el=>el.onclick=()=>toast('第一课试看已开启（演示）'));
    $$('[data-modal]').forEach(el=>el.onclick=()=>{const t=el.dataset.modal;if(t==='login'||t==='register')showAuth(t,el.dataset.next||'dashboard');if(t==='business')showBusiness();if(t==='course')showCourseForm();});
    $$('[data-category]').forEach(el=>el.onclick=()=>{state.filters.category=el.dataset.category;go('courses');});
    $$('[data-lesson]').forEach(el=>el.onclick=()=>{const [id,i]=el.dataset.lesson.split(':');go(`learn/${id}/${i}`);});
    $$('[data-complete]').forEach(el=>el.onclick=()=>{const [id,si]=el.dataset.complete.split(':');const i=Number(si);state.progress[id]=state.progress[id]||[];if(!state.progress[id].includes(i))state.progress[id].push(i);save();const c=state.courses.find(x=>x.id===id);if(i<c.lessons.length-1){toast('本课已完成');go(`learn/${id}/${i+1}`);}else{toast('恭喜完成课程，证书已生成');go('dashboard');}});
    $$('[data-prev]').forEach(el=>el.onclick=()=>{const [id,si]=el.dataset.prev.split(':');go(`learn/${id}/${Math.max(0,Number(si)-1)}`);});
    const gs=$('#global-search'); if(gs) gs.onsubmit=e=>{e.preventDefault();state.query=$('input',gs).value.trim();go('courses');};
    const cq=$('#catalog-q'); if(cq) cq.oninput=e=>{state.query=e.target.value;clearTimeout(cq._t);cq._t=setTimeout(render,180);};
    $$('input[name="cat"]').forEach(el=>el.onchange=()=>{state.filters.category=el.value;render();});
    const level=$('#level'); if(level) level.onchange=()=>{state.filters.level=level.value;render();};
    const logout=$('#logout'); if(logout) logout.onclick=()=>{state.user=null;save();toast('已退出登录');go('home');};
    const user=$('#user-menu'); if(user) user.onclick=()=>go('dashboard');
    const dp=$('#demo-play'); if(dp) dp.onclick=()=>toast('这里可接入品牌介绍视频');
    const lp=$('#lesson-play'); if(lp) lp.onclick=()=>{lp.textContent=lp.textContent==='▶'?'❚❚':'▶';toast('视频播放器演示');};
  }
  window.addEventListener('hashchange',render);
  render();
})();
