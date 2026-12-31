
(function(){
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mainMenu');
  toggle.addEventListener('click', function(){
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
  });
  menu.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 导航高亮 ---------- */
  var navLinks = Array.prototype.slice.call(menu.querySelectorAll('a'));
  var sections = navLinks.map(function(a){
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  function setActive(){
    var pos = window.scrollY + 140;
    var current = 0;
    sections.forEach(function(sec, i){
      if(sec.offsetTop <= pos) current = i;
    });
    navLinks.forEach(function(a, i){
      a.classList.toggle('active', i === current);
    });
  }
  window.addEventListener('scroll', setActive, {passive:true});
  setActive();

  /* ---------- 标签筛选 + 搜索 ---------- */
  var chips = document.querySelectorAll('#filters .chip');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var tip = document.getElementById('filterTip');
  var noResult = document.getElementById('noResult');
  var activeCat = 'all';

  function applyFilter(){
    var kw = searchInput.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var catOk = (activeCat === 'all') || (card.dataset.cat === activeCat);
      var text = (card.dataset.key || '') + ' ' + card.textContent.toLowerCase();
      var kwOk = !kw || text.indexOf(kw) !== -1;
      var ok = catOk && kwOk;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    if(shown === 0){
      noResult.classList.add('show');
      tip.textContent = '没有匹配的服务方向';
    }else{
      noResult.classList.remove('show');
      tip.textContent = '当前显示 ' + shown + ' 项服务方向' + (kw ? '（关键词：' + searchInput.value.trim() + '）' : '');
    }
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      activeCat = chip.dataset.cat;
      applyFilter();
    });
  });
  searchInput.addEventListener('input', applyFilter);
  applyFilter();

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
  }

  /* ---------- 点赞 ---------- */
  document.querySelectorAll('[data-like]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var n = btn.querySelector('.n');
      var on = btn.classList.toggle('on');
      var base = parseInt(btn.dataset.base || n.textContent, 10);
      btn.dataset.base = base;
      n.textContent = on ? base + 1 : base;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      showToast(on ? '已点赞，感谢支持' : '已取消点赞');
    });
  });

  /* ---------- 收藏 ---------- */
  document.querySelectorAll('[data-fav]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var on = btn.classList.toggle('on');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '已收藏' : '收藏';
      showToast(on ? '已加入收藏，稍后可在此查看' : '已取消收藏');
    });
  });

  /* ---------- 复制链接 ---------- */
  document.getElementById('copyBtn').addEventListener('click', function(){
    var url = location.href;
    function done(){ showToast('本页链接已复制到剪贴板'); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(function(){
        fallbackCopy(url); done();
      });
    }else{
      fallbackCopy(url); done();
    }
  });
  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta);
  }

  /* ---------- FAQ 折叠 ---------- */
  var faqItems = document.querySelectorAll('#faqList .faq-item');
  faqItems.forEach(function(item){
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function(){
      var isOpen = item.classList.toggle('open');
      q.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  /* ---------- 弹窗 ---------- */
  var mask = document.getElementById('modalMask');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');

  function openModal(title, html){
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    mask.classList.add('show');
    mask.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    var first = mask.querySelector('input,textarea,button.close');
    if(first) first.focus();
  }
  function closeModal(){
    mask.classList.remove('show');
    mask.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  modalClose.addEventListener('click', closeModal);
  mask.addEventListener('click', function(e){
    if(e.target === mask) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && mask.classList.contains('show')) closeModal();
  });

  document.getElementById('openPost').addEventListener('click', function(){
    openModal('投稿入口',
      '<p>填写你的选题构想，我们会在两个工作日内给出方向建议。</p>' +
      '<input type="text" id="postTopic" placeholder="选题名称" aria-label="选题名称">' +
      '<input type="text" id="postChannel" placeholder="计划发布渠道" aria-label="计划发布渠道">' +
      '<textarea id="postDesc" placeholder="简单描述内容结构与想解决的问题" aria-label="内容描述"></textarea>' +
      '<button class="btn" type="button" id="postSubmit">提交选题</button>'
    );
    document.getElementById('postSubmit').addEventListener('click', function(){
      var topic = document.getElementById('postTopic').value.trim();
      if(!topic){
        showToast('请先填写选题名称');
        return;
      }
      closeModal();
      showToast('选题已提交，我们会尽快与你联系');
    });
  });

  document.getElementById('openReport').addEventListener('click', function(){
    openModal('意见反馈',
      '<p>发现内容问题或有改进建议，欢迎告诉我们。</p>' +
      '<textarea id="reportText" placeholder="请描述你遇到的问题或建议" aria-label="反馈内容"></textarea>' +
      '<button class="btn" type="button" id="reportSubmit">提交反馈</button>'
    );
    document.getElementById('reportSubmit').addEventListener('click', function(){
      var text = document.getElementById('reportText').value.trim();
      if(text.length < 5){
        showToast('请至少填写 5 个字，便于我们了解情况');
        return;
      }
      closeModal();
      showToast('反馈已收到，感谢你的帮助');
    });
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function(){
    toTop.classList.toggle('show', window.scrollY > 420);
  }, {passive:true});
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

})();
