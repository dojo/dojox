dojo.provide("dojox.secure.tests.sandboxHTML");
dojo.require("dojox.secure.sandbox");

(function(){
	var counter = 0;
	function makeSandbox(){
		var div = document.createElement("div");
		div.id = "sandboxHTMLTest" + (counter++);
		document.body.appendChild(div);
		return {node: div, sandbox: dojox.secure.sandbox(div)};
	}
	function tryEvaluate(sb, js){
		try{
			sb.sandbox.evaluate(js);
		}catch(e){
			return e;
		}
		return null;
	}
	function later(t, check){
		var d = new doh.Deferred();
		setTimeout(d.getTestCallback(check), 500); // give any image/frame load a chance to fire
		return d;
	}

	doh.register("dojox.secure.tests.sandboxHTML.bad",
		[
			function imgOnerrorNotRun(t){
				window.__sbImg = 0;
				var sb = makeSandbox();
				var err = tryEvaluate(sb, "element.innerHTML = '<img src=\"x\" onerror=\"window.__sbImg=1\">';");
				t.t(err);
				return later(t, function(){
					t.is(0, window.__sbImg);
					t.f(sb.node.getElementsByTagName("img").length);
				});
			},
			function docWriteImgOnerrorNotRun(t){
				window.__sbImgW = 0;
				var sb = makeSandbox();
				var err = tryEvaluate(sb, "document.write('<img src=\"x\" onerror=\"window.__sbImgW=1\">');");
				t.t(err);
				return later(t, function(){
					t.is(0, window.__sbImgW);
				});
			},
			function iframeSrcdocRejected(t){
				window.__sbFrame = 0;
				var sb = makeSandbox();
				var err = tryEvaluate(sb, "element.innerHTML = '<iframe srcdoc=\"&lt;script&gt;parent.__sbFrame=1&lt;/script&gt;\"></iframe>';");
				t.t(err);
				return later(t, function(){
					t.is(0, window.__sbFrame);
					t.f(sb.node.getElementsByTagName("iframe").length);
				});
			},
			function embeddedContentTagsRejected(t){
				dojo.forEach(["iframe", "object", "embed", "applet"], function(tag){
					var sb = makeSandbox();
					t.t(tryEvaluate(sb, "element.innerHTML = '<" + tag + " src=\"about:blank\"></" + tag + ">';"), tag);
					t.f(sb.node.getElementsByTagName(tag).length, tag);
				});
			},
			function createdIframeRejected(t){
				var sb = makeSandbox();
				var err = tryEvaluate(sb, "var f = document.createElement('iframe'); element.appendChild(f);");
				t.t(err);
				t.f(sb.node.getElementsByTagName("iframe").length);
			},
			function unscopedStyleDoesNotAffectHost(t){
				var host = document.createElement("div");
				host.id = "sandboxHTMLHost";
				host.style.color = "rgb(0, 0, 0)";
				host.innerHTML = "host";
				document.body.appendChild(host);
				var before = dojo.style(host, "color");
				var sb = makeSandbox();
				tryEvaluate(sb, "element.innerHTML = '<style>#sandboxHTMLHost{color:rgb(1,2,3) !important}</style>';");
				t.is(before, dojo.style(host, "color"));
				t.f(sb.node.innerHTML.indexOf("#sandboxHTMLHost{") > -1 && sb.node.innerHTML.indexOf("#" + sb.node.id + " #sandboxHTMLHost") == -1);
				document.body.removeChild(host);
			},
			function unsafeCssStillRejected(t){
				var sb = makeSandbox();
				t.t(tryEvaluate(sb, "element.innerHTML = '<style>@import url(x.css);</style>';"));
				t.t(tryEvaluate(sb, "element.innerHTML = '<style>a{behavior:url(x.htc)}</style>';"));
			},
			function hiddenPropertiesRejected(t){
				// a control can hide the form property that has the same name
				dojo.forEach(["childNodes", "attributes", "nodeType"], function(name){
					var sb = makeSandbox();
					t.t(tryEvaluate(sb, "element.innerHTML = '<form onclick=\"1\"><input name=\"" + name + "\"><iframe></iframe></form>';"), name);
					t.f(sb.node.getElementsByTagName("form").length, name);
				});
			},
			function pageWideTagsRejected(t){
				dojo.forEach(["<base href=\"http://example.com/\">", "<meta http-equiv=\"refresh\" content=\"9\">", "<template><img></template>"], function(html){
					t.t(tryEvaluate(makeSandbox(), "element.innerHTML = '" + html + "';"), html);
				});
			},
			function scriptUrlsRejected(t){
				dojo.forEach(["<form action=\"javascript:1\"></form>", "<button formaction=\"javascript:1\">x</button>",
					"<a href=\"java&#10;script:1\">x</a>", "<a href=\"httpx:1\">x</a>"], function(html){
					t.t(tryEvaluate(makeSandbox(), "element.innerHTML = '" + html + "';"), html);
				});
				t.t(tryEvaluate(makeSandbox(), "var a = document.createElement('a'); element.appendChild(a); a.href = 'javascript:1';"));
				t.t(tryEvaluate(makeSandbox(), "var a = document.createElement('a'); a.setAttribute('href', 'javascript:1');"));
				t.t(tryEvaluate(makeSandbox(), "var i = document.createElement('img'); i.setAttribute('onerror', '1');"));
				t.t(tryEvaluate(makeSandbox(), "var a = document.createElement('a'); a.href = 'mailto:x'; element.appendChild(a); a.protocol = 'javascript:';"));
				t.t(tryEvaluate(makeSandbox(), "var a = document.createElement('a'); a.href = 'mailto:x'; element.appendChild(a); a.protocol = 'javascript';"));
			},
			function otherNodeMethodsRejected(t){
				var sb = makeSandbox();
				t.t(tryEvaluate(sb, "element.insertAdjacentHTML('beforeend', '<b>x</b>');"));
				t.t(tryEvaluate(sb, "element.append(document.createElement('b'));"));
				t.t(tryEvaluate(sb, "element.closest('body').setAttribute('data-sb', '1');"));
				t.f(document.body.getAttribute("data-sb"));
			},
			function methodNamesRejected(t){
				t.t(tryEvaluate(makeSandbox(), "hitch(null, 'isNaN');"));
				t.t(tryEvaluate(makeSandbox(), "partial('isNaN');"));
				t.t(tryEvaluate(makeSandbox(), "connect({f: function(){}}, 'f', null, 'isNaN');"));
				t.t(tryEvaluate(makeSandbox(), "query('i').forEach('1');"));
			},
			function queryMethodsChecked(t){
				var html = "element.innerHTML = '<i>x</i>'; ";
				t.t(tryEvaluate(makeSandbox(), html + "query('i').attr('onclick', '1');"));
				t.t(tryEvaluate(makeSandbox(), html + "query('i').attr({onclick: '1'});"));
				t.t(tryEvaluate(makeSandbox(), html + "query('i').attr({title: 'hi', innerHTML: '<iframe></iframe>'});"));
				t.t(tryEvaluate(makeSandbox(), html + "query('i').attr('innerHTML', '<iframe></iframe>');"));
				t.t(tryEvaluate(makeSandbox(), html + "query('i').adopt('body');"));
			},
			function nodeAfterScriptChecked(t){
				// a script removes itself while its siblings are checked
				window.__sbAfterScript = 0;
				dojo.forEach(["element.innerHTML = '<script></script><img src=\"x\" onerror=\"window.__sbAfterScript=1\">';",
					"element.innerHTML = '<div><script>1</script><img src=\"x\" onerror=\"window.__sbAfterScript=1\"></div>';",
					"document.write('<script></script><img src=\"x\" onerror=\"window.__sbAfterScript=1\">');"], function(js){
					var sb = makeSandbox();
					t.t(tryEvaluate(sb, js), js);
					t.f(sb.node.getElementsByTagName("img").length, js);
				});
				return later(t, function(){
					t.is(0, window.__sbAfterScript);
				});
			}
		]);

	doh.register("dojox.secure.tests.sandboxHTML.good",
		[
			function plainMarkupWorks(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<p><b>bold</b> text</p>';"));
				t.t(sb.node.innerHTML.match(/<b>bold<\/b> text/));
			},
			function docWriteWorks(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "document.write('<div>written</div>');"));
				t.t(sb.node.innerHTML.match(/written/));
			},
			function scopedStyleAppliesInsideSandbox(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<style>.sbin{color:rgb(9,8,7)}</style><span class=\"sbin\">in</span>';"));
				var span = sb.node.getElementsByTagName("span")[0];
				t.t(span);
				t.is("rgb(9, 8, 7)", dojo.style(span, "color"));
				t.t(sb.node.innerHTML.indexOf("#" + sb.node.id + " .sbin") > -1);
			},
			function linkHrefAllowed(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<a href=\"http://example.com/\">x</a>';"));
				t.is(1, sb.node.getElementsByTagName("a").length);
			},
			function formsAndUrlsWork(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<form action=\"save?at=10:30\"><input name=\"title\"><button>x</button></form><a href=\"page.html#a:b\">y</a><img src=\"/a.png\">';"));
				t.is(1, sb.node.getElementsByTagName("form").length);
				t.is(1, sb.node.getElementsByTagName("img").length);
			},
			function nodeMethodsWork(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "var a = document.createElement('a'); a.setAttribute('title', 'hi'); a.href = 'http://example.com/'; a.style.color = 'red'; element.appendChild(a);"));
				var a = sb.node.getElementsByTagName("a")[0];
				t.is("hi", a.title);
				t.is("red", a.style.color);
				t.f(tryEvaluate(sb, "var a = document.createElement('a'); a.href = 'http://example.com/'; a.protocol = 'https'; element.appendChild(a);"));
				t.is("https://example.com/", sb.node.getElementsByTagName("a")[1].href);
			},
			function hiddenParentWorks(t){
				// a control named parentNode must not hide the parent of the form
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<form id=\"sbForm\"><input name=\"parentNode\"></form>'; document.getElementById('sbForm').title = 'hi';"));
				t.is("hi", sb.node.firstChild.title);
			},
			function moreMethodsWork(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "element.innerHTML = '<i>x</i><b>y</b>'; query('i').attr({title: 'hi', id: 'sbAttr'});"));
				var i = sb.node.getElementsByTagName("i")[0];
				t.is("hi", i.title);
				t.is("sbAttr", i.id);
				t.f(tryEvaluate(sb, "element.querySelector('i').style.setProperty('color', 'red'); element.querySelector('b').remove();"));
				t.is("red", i.style.color);
				t.f(sb.node.getElementsByTagName("b").length);
			},
			function textDataWorks(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "var n = document.createTextNode('a'); n.data = 'note: hi'; element.appendChild(n);"));
				t.is("note: hi", sb.node.innerHTML);
			},
			function functionsWork(t){
				var sb = makeSandbox();
				t.f(tryEvaluate(sb, "var o = {f: function(v){}, g: function(v){ element.innerHTML = v; }}; connect(o, 'f', o, 'g'); var h = hitch(o, 'f'); h('hi');"));
				t.is("hi", sb.node.innerHTML);
				t.f(tryEvaluate(sb, "element.innerHTML = '<i>x</i>'; query('i').attr('title', 'hi').addClass('k').forEach(function(i){ i.innerHTML = 'y'; });"));
				var i = sb.node.getElementsByTagName("i")[0];
				t.is("hi", i.title);
				t.is("k", i.className);
				t.is("y", i.innerHTML);
			}
		]);
})();
