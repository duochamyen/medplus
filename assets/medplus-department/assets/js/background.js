(function (app) {
  // Keep the controller contract without allocating background text or motion.
  app.createBackground = function () { return { setPaused: function () {} }; };
})((window.Portfolio ||= {}));
