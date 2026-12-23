define(["require", "doh", "dojo/dom-construct", "dojo/_base/window"], function(require, doh, domConstruct, win){

	// The markup builders only run their real code path when a QuickTime plugin is
	// detected, so a fake plugin entry is installed while a fresh copy of the
	// module is loaded.  The module is loaded under a separate package name so
	// that it is evaluated again even if it has been loaded before.
	function withFakePlugin(callback){
		var d = new doh.Deferred(),
			had = Object.prototype.hasOwnProperty.call(navigator, "plugins"),
			fake = [{ name: "QuickTime Plug-in" }];
		Object.defineProperty(navigator, "plugins", { value: fake, configurable: true });
		require({ packages: [{ name: "dojoxEmbedQuicktimeTest", location: require.toUrl("dojox/embed") }] });
		require(["dojoxEmbedQuicktimeTest/Quicktime"], function(Quicktime){
			var node = domConstruct.create("div", null, win.body());
			try{
				callback(Quicktime, node);
				d.callback(true);
			}catch(e){
				d.errback(e);
			}finally{
				domConstruct.destroy(node);
				if(!had){ delete navigator.plugins; }
			}
		});
		return d;
	}

	doh.register("dojox.embed.tests.Quicktime", [
		{
			name: "escapes path, id, size and params",
			timeout: 4000,
			runTest: function(t){
				return withFakePlugin(function(Quicktime, node){
					Quicktime.place({
						path: "m.mov\"><img id=\"xPath\" src=x>",
						id: "q\"><img id=\"xId\" src=x>",
						width: "1\"><img id=\"xWidth\" src=x>",
						height: "2\"><img id=\"xHeight\" src=x>",
						params: { "k\"><img id=\"xKey\" src=x>": "v\"><img id=\"xVal\" src=x>" }
					}, node);
					t.is(0, node.getElementsByTagName("img").length);
					t.is(1, node.getElementsByTagName("embed").length);
				});
			}
		}
	]);
});
