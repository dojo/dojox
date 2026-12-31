define([
	"doh/main",
	"require",
	"dojox/widget/tests/_Invalidating",
	"dojox/widget/tests/trustedTypes",
	"dojox/widget/tests/Selection"
], function(doh, require){
	doh.registerUrl("dojox.widget.tests.Rotator", require.toUrl("./Rotator.html"), 999999);
	doh.registerUrl("dojox.widget.tests.Rotator with a CSP", require.toUrl("./Rotator.html?csp"), 999999);
	doh.registerUrl("dojox.widget.tests.ThumbnailController", require.toUrl("./ThumbnailController.html"), 999999);
	doh.registerUrl("dojox.widget.tests.UpgradeBar", require.toUrl("./UpgradeBar.html"), 999999);
	doh.registerUrl("dojox.widget.tests.UpgradeBar with a CSP", require.toUrl("./UpgradeBar.html?csp"), 999999);
});
