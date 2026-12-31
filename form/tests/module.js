define(["doh/main", "require"], function(doh, require){

	doh.register("form.trustedTypes", require.toUrl("./trustedTypes.html"), 999999);
	doh.register("form.ListInputText", require.toUrl("./ListInputText.html"), 999999);
	doh.register("form.FileUploaderList", require.toUrl("./FileUploaderList.html"), 999999);
	doh.register("form.RangeSlider", require.toUrl("./test_RangeSlider.html?mode=test"), 999999);

});
