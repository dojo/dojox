define(["doh/main", "require"], function(doh, require){

	doh.registerUrl("dojox.calc.tests.test_Executor", require.toUrl("./test_Executor.html"), 999999);
	doh.registerUrl("dojox.calc.tests.test_Display", require.toUrl("./test_Display.html"), 999999);
});
