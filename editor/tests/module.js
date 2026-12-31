dojo.provide("dojox.editor.tests.module");

try{
	var userArgs = window.location.search.replace(/[\?&](dojoUrl|testUrl|testModule)=[^&]*/g,"").replace(/^&/,"?");

	// Base editor functionality
	doh.registerUrl("dojox.editor.tests.robot.Editor_Smiley", dojo.moduleUrl("dojox","editor/tests/robot/Editor_Smiley.html"+userArgs), 99999999);
	doh.registerUrl("dojox.editor.tests.editorAutoUrlLinkEscape", dojo.moduleUrl("dojox","editor/tests/editorAutoUrlLinkEscape.html"+userArgs));
	doh.registerUrl("dojox.editor.tests.editorPreviewScript", dojo.moduleUrl("dojox","editor/tests/editorPreviewScript.html"+userArgs));
	doh.registerUrl("dojox.editor.tests.editorDialogQuotes", dojo.moduleUrl("dojox","editor/tests/editorDialogQuotes.html"+userArgs));
	doh.registerUrl("dojox.editor.tests.editorEntityPalette", dojo.moduleUrl("dojox","editor/tests/editorEntityPalette.html"+userArgs));
	doh.registerUrl("dojox.editor.tests.trustedTypes", dojo.moduleUrl("dojox","editor/tests/trustedTypes.html"+userArgs));

    
}catch(e){
	doh.debug(e);
}



