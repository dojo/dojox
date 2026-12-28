dojo.provide("dojox.atom.tests.widget.FeedViewer");
dojo.require("dojox.atom.io.model");
dojo.require("dojox.atom.widget.FeedViewer");
dojo.require("dojox.xml.parser");

(function(){
	function showTitle(title, newTitle){
		// returns the node that shows the title of the only entry of a feed,
		// after an update of the entry if there is a new title
		var updated = "<updated>2026-01-01T00:00:00Z</updated>";
		var doc = dojox.xml.parser.parse('<feed xmlns="http://www.w3.org/2005/Atom"><id>feed</id>' + updated +
			"<entry>" + title + "<id>entry</id>" + updated + "</entry></feed>");
		var feed = new dojox.atom.io.model.Feed();
		feed.buildFromDom(doc.documentElement);
		var viewer = new dojox.atom.widget.FeedViewer({});
		viewer.startup();
		viewer.setFeed(feed);
		if(newTitle){
			var entry = feed.entries[0];
			entry.setTitle(newTitle, "text");
			viewer.localSaveOnly = true;
			viewer._currentSelection = {_entryWidget: viewer.childWidgets[1]};
			viewer._handleEvent({action: "update", entry: entry});
		}
		var node = dojo.query(".feedViewerEntryTitle", viewer.domNode)[0].lastChild;
		viewer.destroy();
		return node;
	}

	function checkText(t, expected, title, newTitle){
		var node = showTitle(title, newTitle);
		t.is(0, node.getElementsByTagName("*").length);
		t.is(expected, node.innerText || node.textContent);
	}

	doh.register("dojox.atom.tests.widget.FeedViewer", [
		function textTitle(t){
			checkText(t, "AT&T 1 < 2", "<title>AT&amp;T 1 &lt; 2</title>");
			checkText(t, "AT&T 1 < 2", '<title type="text">AT&amp;T 1 &lt; 2</title>');
			checkText(t, "a &lt; b", "<title>a &amp;lt; b</title>");
		},
		function textTitleInCdata(t){
			checkText(t, "AT&T &amp; 1 < 2", "<title><![CDATA[AT&T &amp; 1 < 2]]></title>");
			checkText(t, "a > b <i>c</i>", "<title><![CDATA[a > b <i>c</i>]]></title>");
			checkText(t, "a > b <i>c</i>", '<title type="text"><![CDATA[a > b <i>c</i>]]></title>');
		},
		function textPlainTitle(t){
			checkText(t, "a > b <i>c</i>", '<title type="text/plain"><![CDATA[a > b <i>c</i>]]></title>');
		},
		function emptyTextTitle(t){
			checkText(t, "", "<title></title>");
			checkText(t, "", '<title type="text"></title>');
		},
		function updatedTextTitle(t){
			checkText(t, "a > b <i>c</i>", "<title>old</title>", "a > b <i>c</i>");
		},
		function htmlTitle(t){
			t.is("<b>bold</b> &amp;", showTitle('<title type="html">&lt;b&gt;bold&lt;/b&gt; &amp;amp;</title>').innerHTML);
		}
	]);
})();
