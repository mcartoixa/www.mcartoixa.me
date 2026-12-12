/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
module.exports = function (grunt) {
  require('load-grunt-tasks')(grunt);
  require('logfile-grunt')(grunt, { filePath: './build.log', clearLogFile: true });

  const path = require('node:path');
  const rexcape = require('regexp.escape');

  grunt.initConfig({
    package: grunt.file.readJSON('./package.json'),
    clean: {
      build: ['tmp/']
    },
    env: {
      prepare: {
        NODE_ENV: 'production',
        SKIA_CANVAS_STRICT: 'true'
      }
    },
    exec: {
      'analyze-astro': 'astro-check --minimumFailingSeverity warning',
      'analyze-eslint-json':  {
        command: 'eslint . --format json --output-file ./tmp/eslint-results.json --cache --cache-location ./.tmp/eslint-cache/',
        exitCode: [0, 1, 2] // Let the stylish formatter fail on errors
      },
      'analyze-eslint-stylish': 'eslint . --format stylish --cache --cache-location ./.tmp/eslint-cache/',
      'analyze-cloc-nix': 'perl .tmp/cloc.pl --3 --progress-rate=0 --xml --exclude-dir=.astro,.tmp,node_modules,tmp --out tmp/cloc-results.xml .',
      'analyze-cloc-win': '.tmp\\cloc.exe --3 --progress-rate=0 --xml --exclude-dir=.astro,.tmp,node_modules,tmp --out tmp\\cloc-results.xml .',
      'analyze-jscpd': 'jscpd --reporters console,xml --output ./tmp --report-name jscpd-results',
      'compile-astro': 'astro build',
      'package-msdeploy-win': `msdeploy.exe -verb:sync -source:contentPath=${path.resolve('./tmp/bin/dist')} -dest:package=${path.resolve('./tmp/out/bin/package.zip')} -replace:objectName=path,match="${rexcape(path.resolve('./tmp/bin/dist'))}",replace="C:\\inetpub\\<%= package.name %>\\"`,
      'prepare-astro': 'astro sync',
      'test-vitest': 'vitest run --coverage.enabled=true',
    },
    zip: {
      package: {
        cwd: './tmp/bin/dist',
        src: ['./tmp/bin/dist/**'],
        dest: './tmp/out/bin/<%= package.name %>.zip'
      }
    },
  });

  grunt.registerTask('analyze:cloc', () => {
    if (process.platform === 'win32') {
      grunt.task.run('exec:analyze-cloc-win');
    } else {
      grunt.task.run('exec:analyze-cloc-nix');
    }
  });
  grunt.registerTask('analyze-eslint', [
    'exec:analyze-eslint-json',
    'exec:analyze-eslint-stylish'
  ]);

  grunt.registerTask('package:msdeploy', () => {
    if (process.platform === 'win32') grunt.task.run('exec:package-msdeploy-win');
  });

  grunt.registerTask('analyze', [
    'run-once:prepare',
    'run-once:analyze-eslint',
    'exec:analyze-astro',
    'exec:analyze-jscpd',
    'analyze:cloc'
  ]);
  // clean already exists...
  grunt.registerTask('clean-do', [
    'run-once:prepare',
    'clean:build',
    'exec:prepare-astro'
  ]);
  grunt.registerTask('compile', ['run-once:prepare', 'exec:compile-astro']);
  grunt.registerTask('package', [
    'run-once:prepare',
    'run-once:compile',
    'zip:package',
    'package:msdeploy'
  ]);
  grunt.registerTask('prepare', ['env:prepare', 'exec:prepare-astro']);
  grunt.registerTask('test', ['run-once:prepare', 'exec:test-vitest']);

  grunt.registerTask('build', ['run-once:analyze', 'run-once:compile', 'run-once:test']);
  grunt.registerTask('rebuild', ['run-once:clean-do', 'run-once:build']);
  grunt.registerTask('release', ['rebuild', 'run-once:package']);
  grunt.registerTask('default', ['build']);
}
