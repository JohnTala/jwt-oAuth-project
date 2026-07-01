const router=require('express').Router();
const userControllers=require('../controllers/userControllers')

router.get('/signup',userControllers.get_signup)
router.get('/login',userControllers.get_login)
router.post('/signup',userControllers.post_signup)
router.post('/login',userControllers.post_login)
router.get('/logout',userControllers.get_logout)

module.exports=router;