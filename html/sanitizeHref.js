define(["dojo/_base/lang"], function(lang){

	// module:
	//		dojox/html/sanitizeHref

	var sanitizeHref = function(/*String*/ href){
		// summary:
		//		Drops executable href schemes from a link that comes from data.
		// description:
		//		The items of a store or the entries of a feed are data, not markup
		//		or code for this page. A javascript:, vbscript: or data:text/html
		//		href would run script when the link is opened, so it is replaced
		//		with an empty href. Other values, including http:, https:, tel:,
		//		mailto:, relative and # hrefs, are kept as they are. Control
		//		characters and spaces are ignored while checking, because browsers
		//		strip them from URLs (for example "java\tscript:").
		// href:
		//		The link, as it is in the data.
		// returns:
		//		The href, or an empty string if it must not be opened.
		if(href == null){ return href; }
		var normalized = String(href).replace(/[\u0000-\u0020\u007f]/g, "");
		if(/^(javascript|vbscript):/i.test(normalized) ||
				/^data:text\/html(?:[;,]|$)/i.test(normalized)){
			return "";
		}
		return href;	// String
	};

	// for the widgets that use dojo.require()
	lang.setObject("dojox.html.sanitizeHref", sanitizeHref);

	return sanitizeHref;
});
