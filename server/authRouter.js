const Router = require("express");
const router = new Router();
const authController = require('./authController');




router.post("/registrationServer", authController.registration);

router.post("/loginServer", authController.login);

router.get('/getUser', authController.getUser);


module.exports = router;