src\MiscModule\Workflow\AssessmentNew.tsx
src\MiscModule\Workflow\Conclusion.tsx
 
 
 docker build -t cattle-ui .    


 docker save -o C:/DockerImages/cattle-ui.tar cattle-ui:latest                                        
                                                                                                                            
for production

2. docker compose build
3. docker tag cattle-ui:latest vishalchauhan473/act_repo:cattle-uiV1.0

4. docker push vishalchauhan473/act_repo:cattle-uiV1.0
5. docker save -o C:/DockerImages/cattle-uiV1.0.tar vishalchauhan473/act_repo:cattle-uiV1.0

docker save -o D:\DevIT\ACT\prod_tar\cattle-uiV1.0.tar vishalchauhan473/act_repo:cattle-uiV1.0

you have to login only once


docker save -o D:\DevIT\ACT\prod_tar\cattle-ui.tar cattle-ui:latest

docker save -o D:\DevIT\ACT\tar\cattle-ui.tar cattle-ui:latest



1. docker login -u chvishal@actglobalindia.com
Pass ->Act@1234$