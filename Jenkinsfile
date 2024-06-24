def remoteUrl = env.remoteRepo
def gitCredentials = "SCM"
def service = "doit"
def project = "vnptit.kv2.doit.web_v2"
def sonarProject = "IT.KV2.GP2.DMIT.WEB"
def agentLabel = "gp2"

pipeline {
    agent { label agentLabel }
    options { disableConcurrentBuilds() }
    environment {
        SERVICE_NAME = "${service}"
        PROJECT_NAME = "${project}"
        SQ_PROJ_NAME = "${sonarProject}"
    }
    stages {
        stage('Prepare') {
            steps {
                script {
                    echo 'Prepare from source: ' + env.WORKSPACE
                    if (env.BRANCH_NAME == 'master') {
                        env.VERSION="latest"
                    } else if (env.BRANCH_NAME == 'release') {
                        env.VERSION="stable"
                    } else if (env.TAG_NAME != null) {
                        env.VERSION=env.TAG_NAME
                    } else {
                        env.VERSION=env.BRANCH_NAME
                    }
                    echo 'Prepare version: ' + env.VERSION
                    // Copy config file
                    echo "No config to copy!"
                }
            }
        }
        stage('SonarQube Analysic') {
            steps {
                script{
                    
                }
            }
        }
        stage('Unit Test & SonarQube Analysic') {
            steps {
                withSonarQubeEnv(installationName: 'VNPTIT.SHARED.SONARQUBE') {
                    script{
                        if (env.BRANCH_NAME == 'test' || env.BRANCH_NAME == 'master') {
                            if (fileExists('src/test.ts')) {
                                docker.image('gp2vnptit2/node-coverage:14.21.3').inside('-v ${WORKSPACE}:/app') {
                                    sh '''#!/bin/bash
                                        npm install
                                        npm install karma-coverage karma-sonarqube-reporter karma-coverage-istanbul-reporter --no-save
                                        ng test --code-coverage || true
                                    '''
                                }
                            }
                            sh '''#!/bin/bash
                                if [ -f "reports/coverage.xml" ] && [ -f "reports/lcov.info" ]; then
                                    ${SONAR_BIN} -Dsonar.projectKey=${SQ_PROJ_NAME} -Dsonar.projectVersion=${BRANCH_NAME} -Dsonar.host.url=${SONAR_HOST_URL} -Dsonar.login=${SONAR_TOKEN} \
                                        -Dsonar.sources=src -Dsonar.exclusions="**/node_modules/**, src/assets/**, dist/**" -Dsonar.tests=src -Dsonar.test.inclusions=**/*.spec.ts \
                                        -Dsonar.testExecutionReportPaths="reports/coverage.xml" -Dsonar.typescript.lcov.reportPaths=reports/lcov.info
                                else
                                    ${SONAR_BIN} -Dsonar.projectKey=${SQ_PROJ_NAME} -Dsonar.projectVersion=${BRANCH_NAME} -Dsonar.host.url=${SONAR_HOST_URL} -Dsonar.login=${SONAR_TOKEN} \
                                        -Dsonar.sources=src -Dsonar.exclusions="**/node_modules/**, src/assets/**, dist/**"
                                fi
                            '''
                        }
                    }
                }
            }
        }
        stage('Quality Gate') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    script {
                        if (env.QUALITY_GATE != 'null') { waitForQualityGate abortPipeline: env.QUALITY_GATE }
                        else { waitForQualityGate abortPipeline: true }
                    }
                }
            }
        }
        stage('Build Docker') {
            steps {
                script {
                    if (env.BRANCH_NAME == 'dev') {
                        sh '''
                            echo "Build binary release DEV"
                            docker run --rm -v ${WORKSPACE}:/app node:12-alpine /bin/sh -c "cd /app;npm install;npm run build:dev"
                            DOCKER_BUILDKIT=1 docker build -f Dockerfile -t ${PROJECT_NAME}:${VERSION} .
                        '''
                    } else {
                        sh '''
                            echo "Build binary release PROD"
                            docker run --rm -v ${WORKSPACE}:/app node:12-alpine /bin/sh -c "cd /app;npm install;npm run build:prod"
                            DOCKER_BUILDKIT=1 docker build -f Dockerfile -t ${PROJECT_NAME}:${VERSION} .
                        '''
                    }
                }
            }
        }
        stage('Nexus') {
            steps {
                script{
                    echo 'Upload binary to Nexus Repository Manager ' + project
                    sh '''#!/bin/bash
                        cp web.config ./dist/
                        cd dist
                        tar -zcf "/tmp/$PROJECT_NAME-$BRANCH_NAME.tar.gz" .
                        curl -u "$NEXUS_AUTHEN" --upload-file "/tmp/$PROJECT_NAME-$BRANCH_NAME.tar.gz" "$NEXUS_URL/$SERVICE_NAME/$PROJECT_NAME-$BRANCH_NAME.tar.gz"
                        echo "Download link: $NEXUS_URL/$SERVICE_NAME/$PROJECT_NAME-$BRANCH_NAME.tar.gz"
                        rm -f "/tmp/$PROJECT_NAME-$BRANCH_NAME.tar.gz"
                    '''
                    echo 'Upload docker image to Nexus Repository Manager '
                    sh '''#! /bin/bash
                        if [ ! -z "$DOCKER_PRIVATE" ]; then
                            localRegistry=$(echo "$DOCKER_PRIVATE" | base64 --decode)
                            localRegistryServer=$(echo $localRegistry | cut -d'|' -f1)
                            localRegistryUser=$(echo $localRegistry | cut -d'|' -f2)
                            localRegistryPassword=$(echo $localRegistry | cut -d'|' -f3)
                            if [ ! -z "$localRegistryServer" ]; then
                                echo "Push ${PROJECT_NAME}:${VERSION} to Nexus Docker Registry: $localRegistryServer"
                                docker login -u $localRegistryUser -p $localRegistryPassword $localRegistryServer
                                docker tag ${PROJECT_NAME}:${VERSION} $localRegistryServer/${PROJECT_NAME}:${VERSION}
                                docker push $localRegistryServer/${PROJECT_NAME}:${VERSION}
                                echo "Push compleled! usage: docker pull $localRegistryServer/${PROJECT_NAME}:${VERSION}"
                            else
                                echo "Nexus Registry not set. Skip push to Nexus Registry!"
                            fi
                        else
                            echo "Nexus Registry not set. Skip push to Nexus Registry!"
                        fi
                    '''
                }
            }
        }
        stage('Re-Deploy') {
            steps {
                script {
                    if ( env.remoteRepo != null) {
                        dir('_imports'){
                            echo "Download deploy info from " + env.remoteRepo + " - " + "${service}"
                            try {
                                checkout([
                                    $class: 'GitSCM', branches: [[name: '*/master']],
                                    doGenerateSubmoduleConfigurations: false,
                                    extensions: [[$class: 'SparseCheckoutPaths', sparseCheckoutPaths: [[path: "${service}/deploy.csv"], [path: "${service}/deploy.sh"]]]],
                                    submoduleCfg: [],
                                    userRemoteConfigs: [[credentialsId: gitCredentials, url: env.remoteRepo]]
                                ])
                            } catch (e) {
                                echo 'Deploy ERROR:' + e
                            }
                            sh "cp -a ${service}/deploy.csv ${service}/deploy.sh ../ || true"
                        }
                        sh "rm -r _imports _imports@tmp || true"
                        echo 'Re-Deploy ' + env.BRANCH_NAME + ' branch ...'
                        def buildFile = fileExists './deploy.sh'
                        if ( buildFile ) {
                            sh "/bin/bash ./deploy.sh deploy.csv"
                        } else {
                            echo "Can not found ./deploy.sh file"
                        }
                    } else {
                        echo "Skip deploy!"
                    }
                }
            }
        }
        stage("UFT Testing") {
            steps {
                script {
                    try {
                        sseBuildAndPublish almDomain: 'ITKV2', almEntityId: '1', almProject: 'VNPTDMIT', almServerName: 'ITKV2_ALM', archiveTestResultsMode: 'ONLY_ARCHIVE_FAILED_TESTS_REPORT', clientType: '', credentialsId: 'ITKV2_ALM', description: '', environmentConfigurationId: '', runType: 'TEST_SET', timeslotDuration: '30'
                    } catch (e) {
                        echo e
                        UFTRunSuccess = '0'
                    }
                }
            }
        }
        stage('Push Message') {
            steps {
                echo "Notify to telegram:"
            }
        }
    }
    post {
        success {            
            withCredentials([string(credentialsId: 'TOKEN', variable: 'TOKEN_TELEGRAM'), string(credentialsId: 'CHAT_ID', variable: 'CHAT_ID_TELEGRAM'), usernamePassword(credentialsId: 'jenkinslog', passwordVariable: 'PASSWORD_JENKINS', usernameVariable: 'USER_JENKINS')]) {
                sh ("""
                    curl -s -X POST "https://api.telegram.org/bot${TOKEN_TELEGRAM}/sendMessage?chat_id=${CHAT_ID_TELEGRAM}&text=${env.JOB_NAME}: POC Branch: ${env.GIT_BRANCH} Build : $BUILD_URL Published = OK"
                """)
            }
        }
        aborted {     
            withCredentials([string(credentialsId: 'TOKEN', variable: 'TOKEN_TELEGRAM'), string(credentialsId: 'CHAT_ID', variable: 'CHAT_ID_TELEGRAM'), usernamePassword(credentialsId: 'jenkinslog', passwordVariable: 'PASSWORD_JENKINS', usernameVariable: 'USER_JENKINS')]) {
                sh ("""
                    curl -s -X POST "https://api.telegram.org/bot${TOKEN_TELEGRAM}/sendMessage?chat_id=${CHAT_ID_TELEGRAM}&text=${env.JOB_NAME}: POC Branch: ${env.GIT_BRANCH} Build : $BUILD_URL Published = Aborted"
                """)
            }
        }
        failure {  
            withCredentials([string(credentialsId: 'TOKEN', variable: 'TOKEN_TELEGRAM'), string(credentialsId: 'CHAT_ID', variable: 'CHAT_ID_TELEGRAM'), usernamePassword(credentialsId: 'jenkinslog', passwordVariable: 'PASSWORD_JENKINS', usernameVariable: 'USER_JENKINS')]) {
                sh ("""
                    curl -s -S  -u $USER_JENKINS:$PASSWORD_JENKINS ${env.BUILD_URL}/logText/progressiveText?start=0 -o tmp.txt
                    cat tmp.txt | grep ERROR > ${PROJECT_NAME}_${env.BRANCH_NAME}.txt
                    curl -s -X POST "https://api.telegram.org/bot${TOKEN_TELEGRAM}/sendMessage?chat_id=${CHAT_ID_TELEGRAM}&text=${env.JOB_NAME}: POC Branch: ${env.GIT_BRANCH} Build : $BUILD_URL Published = Failure"
                    curl -F document=@${PROJECT_NAME}_${env.BRANCH_NAME}.txt https://api.telegram.org/bot${TOKEN_TELEGRAM}/sendDocument?chat_id=${CHAT_ID_TELEGRAM}
                """)
            }
        }
    }
}
