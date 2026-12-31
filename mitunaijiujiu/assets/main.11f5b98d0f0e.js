
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function setNav(open){
    if(!mainNav || !navToggle) return;
    mainNav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕ 关闭' : '☰ 菜单';
  }
  if(navToggle && mainNav){
    navToggle.addEventListener('click', function(){
      setNav(!mainNav.classList.contains('open'));
    });
    mainNav.addEventListener('click', function(e){
      if(e.target && e.target.tagName === 'A'){
        if(window.matchMedia('(max-width: 899px)').matches){
          setNav(false);
        }
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') setNav(false);
    });
  }

  /* ---------- 导航高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#mainNav a'));
  var sections = navLinks.map(function(a){
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  function highlight(){
    var pos = window.scrollY + 140;
    var current = null;
    sections.forEach(function(sec){
      if(sec.offsetTop <= pos) current = sec;
    });
    navLinks.forEach(function(a){
      var match = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('active', !!match);
    });
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    highlight();
    if(toTop) toTop.classList.toggle('show', window.scrollY > 420);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  if(toTop){
    toTop.addEventListener('click', function(){
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- 产品筛选与搜索 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chips .chip'));
  var searchInput = document.getElementById('searchInput');
  var clearSearch = document.getElementById('clearSearch');
  var resultNote = document.getElementById('resultNote');
  var emptyState = document.getElementById('emptyState');
  var activeFilter = 'all';

  function applyFilter(){
    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
      var title = (card.getAttribute('data-title') || '').toLowerCase();
      var text = (card.textContent || '').toLowerCase();
      var matchTag = activeFilter === 'all' || tags.indexOf(activeFilter) !== -1;
      var matchQuery = !q || title.indexOf(q) !== -1 || text.indexOf(q) !== -1 || tags.join(' ').indexOf(q) !== -1;
      var visible = matchTag && matchQuery;
      card.style.display = visible ? '' : 'none';
      if(visible) shown++;
    });
    if(resultNote){
      resultNote.textContent = '当前显示 ' + shown + ' 款蜜臀爱久久产品';
    }
    if(emptyState){
      emptyState.style.display = shown === 0 ? 'block' : 'none';
    }
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      activeFilter = chip.getAttribute('data-filter') || 'all';
      chips.forEach(function(c){
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  if(searchInput){
    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){
        e.preventDefault();
        applyFilter();
      }
    });
  }
  if(clearSearch){
    clearSearch.addEventListener('click', function(){
      if(searchInput) searchInput.value = '';
      activeFilter = 'all';
      chips.forEach(function(c){
        c.setAttribute('aria-pressed', c.getAttribute('data-filter') === 'all' ? 'true' : 'false');
      });
      applyFilter();
    });
  }

  /* ---------- 点赞与收藏 ---------- */
  var favSummary = document.getElementById('favSummary');

  function updateSummary(){
    var favs = cards.filter(function(c){
      var btn = c.querySelector('.fav-btn');
      return btn && btn.getAttribute('aria-pressed') === 'true';
    });
    if(!favSummary) return;
    if(favs.length === 0){
      favSummary.textContent = '还没有收藏任何蜜臀爱久久产品。';
    } else {
      var names = favs.map(function(c){
        var h = c.querySelector('h3');
        return h ? h.textContent.trim() : '';
      }).filter(Boolean);
      favSummary.textContent = '已收藏 ' + favs.length + ' 款：' + names.join('、') + '。';
    }
  }

  cards.forEach(function(card){
    var likeBtn = card.querySelector('.like-btn');
    var favBtn = card.querySelector('.fav-btn');

    if(likeBtn){
      likeBtn.addEventListener('click', function(){
        var base = parseInt(likeBtn.getAttribute('data-count'), 10) || 0;
        var pressed = likeBtn.getAttribute('aria-pressed') === 'true';
        var next = pressed ? base : base + 1;
        likeBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
        likeBtn.classList.toggle('liked', !pressed);
        likeBtn.textContent = '赞 ' + next;
        showToast(pressed ? '已取消点赞' : '已为这款蜜臀爱久久产品点赞');
      });
    }

    if(favBtn){
      favBtn.addEventListener('click', function(){
        var pressed = favBtn.getAttribute('aria-pressed') === 'true';
        favBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
        favBtn.textContent = pressed ? '收藏' : '已收藏';
        updateSummary();
        showToast(pressed ? '已取消收藏' : '已加入收藏夹');
      });
    }
  });

  /* ---------- FAQ 折叠 ---------- */
  var faqBtns = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var panel = btn.nextElementSibling;
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      if(panel) panel.classList.toggle('show', !expanded);
    });
  });

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyLink');
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      var url = window.location.href;
      function done(){
        showToast('蜜臀爱久久页面链接已复制');
      }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(done, fallback);
      } else {
        fallback();
      }
      function fallback(){
        try{
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.setAttribute('readonly','');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          showToast(ok ? '蜜臀爱久久页面链接已复制' : '复制未成功，请手动复制地址栏链接');
        }catch(err){
          showToast('复制未成功，请手动复制地址栏链接');
        }
      }
    });
  }

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById('shareHint');
  if(shareBtn){
    shareBtn.addEventListener('click', function(){
      showToast('可复制链接后粘贴到聊天窗口，与朋友分享蜜臀爱久久');
    });
  }

  /* ---------- 初始化 ---------- */
  applyFilter();
  updateSummary();
  onScroll();
})();
