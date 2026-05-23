FROM nginx:alpine
ARG API_URL=http://localhost:3000
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public /usr/share/nginx/html
RUN echo "window.API_URL = '${API_URL}';" > /usr/share/nginx/html/config.js
EXPOSE 80
