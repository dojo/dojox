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
			}
		]);
})();
