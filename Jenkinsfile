// Runs the Playwright tests in Docker. The Jenkins agent must be Windows, with Docker Desktop running.
pipeline {
  agent any

  parameters {
    choice(name: 'TARGET', choices: ['all', 'shop', 'warehouse'], description: 'Which application to test')
    choice(name: 'TEST_ENV', choices: ['qa', 'staging'], description: 'Which environment to test')
    choice(name: 'BROWSERS', choices: ['chromium', 'all'], description: 'chromium is faster. all adds Firefox and WebKit.')
    booleanParam(name: 'WATCH', defaultValue: false, description: 'Run only the UI tests and show the browser live at http://localhost:6080/vnc.html (slower)')
  }

  options {
    timestamps()
    disableConcurrentBuilds()
    timeout(time: 60, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '10'))
    skipDefaultCheckout() // "Get code" does it, after removing the files of the last build
  }

  environment {
    CONTAINER = 'jenkins-playwright'
    PLAYWRIGHT_JUNIT_OUTPUT_FILE = 'results.xml'
  }

  stages {
    stage('Get code') {
      steps {
        // The build name, such as "#6 staging", also appears in the Allure report.
        script { currentBuild.displayName = "#${env.BUILD_NUMBER} ${params.TEST_ENV}" }
        deleteDir()
        checkout scm
      }
    }
    stage('Build image') {
      steps {
        bat '@docker compose --progress plain build tests'
      }
    }
    stage('Test') {
      steps {
        // docker-compose.yml copies the reports from the container to this folder.
        bat '''@echo off
set "TESTS="
if not "%TARGET%"=="all" set "TESTS=services/%TARGET%/"
set "PROJECTS="
if "%BROWSERS%"=="chromium" set "PROJECTS=--project=*-ui --project=*-api"
set "SERVICE=tests"
if "%WATCH%"=="true" set "SERVICE=--service-ports watch"
docker compose run --rm -T --name %CONTAINER% %SERVICE% %TESTS% %PROJECTS% --reporter=list,html,junit,allure-playwright'''
      }
    }
  }

  post {
    always {
      // Only needed when a build is stopped halfway. Normally the container is already gone.
      bat '@docker rm -f %CONTAINER% >nul 2>&1 & exit /b 0'
      junit testResults: 'results.xml', allowEmptyResults: true
      archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
      // Adds the Allure icon to the build. "Allure" is the tool name in Manage Jenkins > Tools.
      allure commandline: 'Allure', results: [[path: 'allure-results']]
    }
  }
}
