var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function (req, res, next) {
    res.render('index', { title: 'THK Holdings VN' });
});

/* GET socket demo page. */
router.get('/demo', function (req, res, next) {
    res.render('demo', { title: 'Socket.IO Demo' });
});

module.exports = router;
