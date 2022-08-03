FROM nginx:alpine
RUN rm -f /etc/nginx/conf.d/default.conf
ADD ./app /
ADD ./doit.web.conf /etc/nginx/conf.d/
ADD ./start.sh /
RUN chmod +x /start.sh
WORKDIR /app

EXPOSE 80
ENTRYPOINT /start.sh





