FROM nginx:alpine
RUN rm -f /etc/nginx/conf.d/default.conf
WORKDIR /app

ADD ./dist/ /app/
ADD ./web.config /app/
ADD ./doit.web.conf /etc/nginx/conf.d/
ADD ./start.sh /
RUN chmod +x /start.sh

EXPOSE 80
ENTRYPOINT /bin/sh /start.sh
