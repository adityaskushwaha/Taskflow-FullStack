const router = require('express').Router();
const c = require('../controllers/task.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createTaskRules, updateTaskRules } = require('../validators/task.validator');

router.use(protect);

router.route('/').get(c.getTasks).post(createTaskRules, validate, c.createTask);
router.route('/:id')
  .get(c.getTask)
  .put(updateTaskRules, validate, c.updateTask)
  .delete(c.deleteTask);

module.exports = router;
