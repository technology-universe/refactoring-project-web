def version = env.TAG_NAME
def agentLabel = "js"

pipeline {
    agent { label agentLabel }
    options { disableConcurrentBuilds() }
    environment {
        project = "vnptit.kv2.doit.web"
    }
    stages {
        stage('SonarQube Analysis') {
            steps {
                script{
                    if (env.BRANCH_NAME == 'master' || env.TAG_NAME != null){
                        echo '##### Start SonarQube Scan'
                        withSonarQubeEnv('SonarQube_master') {
                        sh '''
                            /opt/sonar-scanner/bin/sonar-scanner -Dsonar.projectKey=${project} -Dsonar.projectVersion="${BRANCH_NAME}" \
                                -Dsonar.sources="./" -Dsonar.language=js -Dsonar.exclusions="**/node_modules/**, src/assets/**, dist/**"
                        '''
                        }
                    } else {
                        echo '##### Skip SonarQube Scan'
                    }
                }
            }
        }
        stage('Build') {
            steps {
                script {
                    if (env.BRANCH_NAME == 'dev') {
                        sh '''
                            docker run --rm -v ${WORKSPACE}:/app node:12-alpine /bin/sh -c "cd /app;npm install;npm run build:dev --optimization --aot=true  --build-optimizer --output-hashing=all"
                        '''
                    } else {
                        sh '''
                            docker run --rm -v ${WORKSPACE}:/app node:12-alpine /bin/sh -c "cd /app;npm install;npm run build --configuration=production --optimization --aot=true  --build-optimizer --output-hashing=all"
                        '''
                    }
                }
            }
        }
        stage('Upload') {
            steps {
                script {
                    echo 'Upload source code to Nexus Repository Manager ' + project
                    sh '''#!/bin/bash
                        cp web.config ./dist/
                        cd dist
                        tar -zcf "/tmp/${project}-$BRANCH_NAME.tar.gz" .
                        curl -u "$nexus_auth" --upload-file "/tmp/${project}-$BRANCH_NAME.tar.gz" "https://nexus.vdc2.com.vn/repository/it2-projects/csdl-bdg/${project}-$BRANCH_NAME.tar.gz"
                        rm -f "/tmp/${project}-$BRANCH_NAME.tar.gz"
                        echo "Download link: https://nexus.vdc2.com.vn/repository/it2-projects/csdl-bdg/${project}-$BRANCH_NAME.tar.gz"
                    '''
                }
            }
        }
    }
}
