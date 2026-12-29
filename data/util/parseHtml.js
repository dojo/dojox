define(["dojo/_base/window", "dojo/dom-attr"], function(win, domAttr){
	// module:
	//		dojox/data/util/parseHtml

	return function(/*String*/ html){
		// summary:
		//		Parses HTML that a store has loaded, and returns a DIV with the result.
		// description:
		//		The HTML is parsed in a document without a window if possible: in the page's
		//		document, the browser would load images and run event handlers of the HTML,
		//		even though the DIV is never added to the page.
		var impl = win.doc.implementation;
		var doc = impl && impl.createHTMLDocument ? impl.createHTMLDocument("") : win.doc;
		var div = doc.createElement("div");
		domAttr.set(div, "innerHTML", html);
		return div; // DOMNode
	};
});
