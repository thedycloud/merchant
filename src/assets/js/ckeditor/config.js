/**
 * @license Copyright (c) 2003-2017, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see LICENSE.md or http://ckeditor.com/license
 */

CKEDITOR.editorConfig = function( config ) {
	// Define changes to default configuration here. For example:
	// config.language = 'fr';
	// config.uiColor = '#AADC6E';
    config.extraPlugins = 'youtube,simage';
    config.imageUploadURL = 'https://api.hladal.com/users/ckeditor/upload';
    // config.imageUploadURL = 'http://localhost:9000/users/ckeditor/upload';
    config.toolbar = [
   ['Bold','Italic','Underline','StrikeThrough','NumberedList','BulletedList','-','JustifyLeft','JustifyCenter','JustifyRight','JustifyBlock','Table','Image','SImage','Youtube','-','Link','TextColor','BGColor','Source']
]
};
