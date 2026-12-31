dojo.provide("dojox.atom.tests.widget.FeedViewer");
dojo.require("dojox.atom.io.model");
dojo.require("dojox.atom.widget.FeedViewer");
dojo.require("dojox.atom.widget.FeedEntryViewer");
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

	function showAuthor(uri){
		// returns the node that shows the author of an entry
		var entry = new dojox.atom.io.model.Entry("entry");
		entry.addAuthor("Ann", "ann@example.com", uri);
		var viewer = new dojox.atom.widget.FeedEntryViewer({displayEntrySections: "authors"});
		viewer.startup();
		viewer.setEntry(entry, null);
		var node = viewer.entryAuthorNode;
		viewer.destroy();
		return node;
	}

	doh.register("dojox.atom.tests.widget.FeedEntryViewer", [
		function authorLink(t){
			var links = showAuthor("https://example.com/ann").getElementsByTagName("a");
			t.is(1, links.length);
			t.is("https://example.com/ann", links[0].getAttribute("href"));
			t.is("Ann (ann@example.com)", links[0].innerText || links[0].textContent);
		},
		function authorLinkThatRunsScript(t){
			// the name is shown without a link
			var node = showAuthor("javascript:void(0)");
			t.is(0, node.getElementsByTagName("a").length);
			t.is("Ann (ann@example.com)", node.innerText || node.textContent);
		}
	]);
})();
