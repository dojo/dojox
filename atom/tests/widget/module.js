define(["doh/runner", "require", "./FeedViewer"], function(doh, require){

	doh.register("atom.widget.trustedTypes", require.toUrl("./trustedTypes.html"), 999999);

});
