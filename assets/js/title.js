(function () {
  'use strict';

  // Preserve exact SEO <title> ("ThuysMao (ThuysMão)...") for Googlebot & social crawlers
  var ua = navigator.userAgent || '';
  if (/bot|crawl|spider|google|bing|slurp|duckduck|baidu|yandex|applebot|facebook|discord|twitter|linkedin|lighthouse|headless/i.test(ua)) {
    return;
  }

  var titles = [
    '@',
    '@T',
    '@Th',
    '@Thu',
    '@Thuy',
    '@Thuys',
    '@ThuysM',
    '@ThuysMã',
    '@ThuysMão'
  ];

  var index = 0;
  setInterval(function () {
    if (document.hidden) return;
    document.title = titles[index];
    index = (index + 1) % titles.length;
  }, 1000);
})();
