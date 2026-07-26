# # Step 1: Use full Node image
# FROM node:18 AS build

# WORKDIR /app

# # Copy package.json and package-lock.json (if exists)
# COPY package*.json ./

# # Install dependencies
# RUN npm install

# # Copy the rest of the application source code
# COPY . .

# # Build the React app
# # RUN npm run build
# RUN NODE_OPTIONS="--max-old-space-size=4096" npm run build


# # Step 2: Serve via Nginx
# FROM nginx:alpine

# # Copy the build folder to Nginx's public folder
# # COPY --from=build /app/build /usr/share/nginx/html

# COPY --from=build /app/dist/act-insure-techui /usr/share/nginx/html

# COPY ssl/certificate.crt /opt/ssl/certificate.crt
# COPY ssl/private.key /opt/ssl/private.key
# COPY ssl/ca_bundle.crt /opt/ssl/ca_bundle.crt

# # ✅ Copy assetlinks.json into Nginx root
# COPY well-known/assetlinks.json /usr/share/nginx/html/.well-known/assetlinks.json

# # Copy nginx configuration file
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# EXPOSE 80

# # Start Nginx in the foreground
# CMD ["nginx", "-g", "daemon off;"]


# Step 1: Use full Node image
FROM node:18 AS build

WORKDIR /app

# Copy package.json and package-lock.json (if exists)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application source code
COPY . .

# Build the React app
# RUN npm run build
RUN NODE_OPTIONS="--max-old-space-size=8192" npm run build -- --configuration production --base-href /insuretech/


# Step 2: Serve via Nginx
FROM nginx:alpine

# Copy the build folder to Nginx's public folder
# COPY --from=build /app/build /usr/share/nginx/html

COPY --from=build /app/dist/ActInsureTechui/browser /usr/share/nginx/html

# COPY ssl/motosurvey.crt /opt/ssl/motosurvey.crt
# COPY ssl/motosurvey.key /opt/ssl/motosurvey.key
# COPY ssl/SSL2BUYEMEARSADomainValidationSecureServerCA.crt /opt/ssl/SSL2BUYEMEARSADomainValidationSecureServerCA.crt
# ✅ Copy assetlinks.json into Nginx root
COPY well-known/assetlinks.json /usr/share/nginx/html/.well-known/assetlinks.json

# Copy nginx configuration file
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Start Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]
