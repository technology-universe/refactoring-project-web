// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-coverage'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      //require('karma-coverage-istanbul-reporter'),
      require('karma-sonarqube-reporter'),
      require('@angular-devkit/build-angular/plugins/karma')
    ],
    client: {
      clearContext: false // leave Jasmine Spec Runner output visible in browser
    },
    //files: [ { pattern: "src/**/*.ts" } ],
    reporters: ['progress', 'coverage', 'sonarqube' ],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['ChromeHeadlessNoSandbox'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-translate', '--disable-extensions', '--remote-debugging-port=9222']
      }
    },
    singleRun: true,
    concurrency: Infinity,
    restartOnFileChange: false,
    browserSocketTimeout: 60000,     // in ms for connection to the test browser, default 20k
    processKillTimeout: 10000,       // in ms for how long to wait after asking browser to shut down
    captureTimeout: 3000000,          // time in ms before it retries to start the browser
    browserNoActivityTimeout: 60000, // time in ms before giving up on browser instance
    sonarqubeReporter: {
      basePath: 'src/app',
      outputFolder: './reports',
      reportName: 'coverage.xml',
      filePattern: '**/*spec.ts',
      encoding: 'utf-8'
    },
    coverageReporter: {
      // specify a common output directory
      dir: './reports',
      reporters: [
        { type: 'lcov', subdir: '.' }
      ]
    }
  });
};
