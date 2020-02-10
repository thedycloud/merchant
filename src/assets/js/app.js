$('.b-header-menu li a.all-menu').click(function (e) {
    console.log('1')
  e.stopPropagation();
  $(this).toggleClass('actives');
  $('body').append( $('<div class="with-backdrop"></div>') );
  $('#items').toggle(10);
});

$('.navbar-cat').click(function (e) {
    console.log('2')
  e.stopPropagation();
  $(this).toggleClass('active-navbar-cat')
  $('body').append( $('<div class="with-backdrop"></div>') );
  $('#items-categories').toggle(10);
});

$('.show-list').click(function (e) {
    console.log('3')
  e.stopPropagation();
  $(this).toggleClass('active-show-list');
  $('.cat-box').hide();
  $(this).next('.cat-box').toggle(10);
});

$(document).click(function() {
  $('.actives').removeClass('actives')
  $('#items').hide();
  $('#items-categories').hide();
  $('.with-backdrop').hide();
  $('.cat-box').hide();
});

$("#ratePhoneDetail").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "15px",
  ratedFill: "#ffc600"
});

$("#rateSoldFulfil").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "12px",
  ratedFill: "#49b85d"
});

$("#rateAverageProduct").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "20px",
  ratedFill: "#ffc600"
});

$(".rateReviewProduct").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "12px",
  ratedFill: "#ffc600"
});

$(".rate-review").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "15px",
  ratedFill: "#ffc600"
});

$(".rate-list-product").rateYo({
  rating: 5,
  readOnly: true,
  starWidth: "15px",
  ratedFill: "#ffc600"
});

$('[data-toggle="tooltip"]').tooltip();

$('#bought-carousel').owlCarousel({
    loop:true,
    margin:10,
    responsiveClass:true,
    responsive:{
        0:{
            items:1,
            nav:true
        },
        600:{
            items:3,
            nav:false
        },
        1000:{
            items:4,
            nav:true,
            loop:false
        }
    }
})

$('#home-carousel').owlCarousel({
    loop:true,
    margin:0,
    responsiveClass:true,
    responsive:{
        0:{
            items:1,
            nav:true
        },
        600:{
            items:3,
            nav:false
        },
        1000:{
            items:4,
            nav:true,
            loop:false
        }
    }
})

$(document).on('click','.searchbychar', function(event) {
    event.preventDefault();
    var target = "#" + this.getAttribute('data-target');
    $('html, body').animate({
        scrollTop: $(target).offset().top
    }, 1000);
});

var b_heade_menu = $('.b-header-menu');

$(window).scroll(function () {
  if ($(this).scrollTop() > 136) {
    b_heade_menu.addClass("f-menu");
  } else {
    b_heade_menu.removeClass("f-menu");
  }
});

$("#drop-contact").dropzone({ url: "/file/post" });

var selectedInput = null;
$(function() {
    $('.mini-search').focus(function() {
      $('.input-group.adds .input-group-addon').addClass('focus')
    }).blur(function(){
      $('.input-group.adds .input-group-addon').removeClass('focus')
    });
});


function addCommas(nStr)
{
    nStr += '';
    x = nStr.split('.');
    x1 = x[0];
    x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + ',' + '$2');
    }
    return x1 + x2;
}

$(function() {
  $( "#slider-range" ).slider({
    range: true,
    min: 0,
    max: 10,
    step: 1,
    values: [ 0, 0 ],
    slide: function( event, ui ) {
        $( "#amount2" ).val( "$" + addCommas(ui.values[ 0 ].toFixed(2)) + " - $" + addCommas(ui.values[ 1 ].toFixed(2)) );
        $( "#amount_high2" ).val(ui.values[ 0 ].toFixed(2));
        $( "#amount_low2" ).val(ui.values[ 1 ].toFixed(2) - .01 );
    }
  });
});

$('.carousel.slide').carousel({
    interval: false
});

// handles the carousel thumbnails
$('[id^=carousel-selector-]').click( function(){
  var id_selector = $(this).attr("id");
  var id = id_selector.substr(id_selector.length -1);
  id = parseInt(id);
  $('.carousel.slide').carousel(id);
  $('[id^=carousel-selector-]').removeClass('selected');
  $(this).addClass('selected');
});

// when the carousel slides, auto update
$('.carousel.slide').on('slid', function (e) {
  var id = $('.item.active').data('slide-number');
  id = parseInt(id);
  $('[id^=carousel-selector-]').removeClass('selected');
  $('[id=carousel-selector-'+id+']').addClass('selected');
});

$("#datepicker-my").datepicker();
$('#btn-datepicker').click(function() {
  $("#datepicker-my").focus();
});

/*******************************
* ACCORDION WITH TOGGLE ICONS
*******************************/
function toggleIcon(e) {
    $(e.target)
        .prev('.panel-heading')
        .find(".more-less")
        // .toggleClass('glyphicon-plus glyphicon-minus');
        .toggleClass('fa-angle-down fa-angle-up');
}
$('.panel-group').on('hidden.bs.collapse', toggleIcon);
$('.panel-group').on('shown.bs.collapse', toggleIcon);

/*******************************
* ACCORDION WITH TOGGLE ICONS
*******************************/
function toggleIconTrack(e) {
    $(e.target)
        .prev('.panel-heading')
        .find(".more-lesss")
        // .toggleClass('glyphicon-plus glyphicon-minus');
        .toggleClass('fa-caret-right fa-caret-down');
}
$('.panel-group').on('hidden.bs.collapse', toggleIconTrack);
$('.panel-group').on('shown.bs.collapse', toggleIconTrack);


// SELLER PAGE

// Add slideDown animation to Bootstrap dropdown when expanding.
$('.seller-page .dropdown').on('show.bs.dropdown', function() {
  $(this).find('.dropdown-menu').first().stop(true, true).slideDown();
});

// Add slideUp animation to Bootstrap dropdown when collapsing.
$('.seller-page .dropdown').on('hide.bs.dropdown', function() {
  $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
});

$(".seller-page .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
  $(this).find(".fa-angle-right").toggleClass("fa-angle-down");
});

$('#bestselling-carousel').owlCarousel({
    loop:true,
    margin:10,
    responsiveClass:true,
    responsive:{
        0:{
            items:1,
            nav:true
        },
        600:{
            items:2,
            nav:false
        },
        1000:{
            items:3,
            nav:true,
            loop:false
        }
    }
})

$('.datepicker').datepicker({
    format: 'mm/dd/yyyy',
    startDate: '-3d'
});

// Add slideUp animation to Bootstrap dropdown when collapsing.
$('.settel-table .dropdown').on('hide.bs.dropdown', function() {
  $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
});

$(".settel-table .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
  $(this).find(".fa-plus").toggleClass("fa-minus");
});
