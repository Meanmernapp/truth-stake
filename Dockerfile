# Use official Node.js base image
FROM node:18

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your project files
COPY . .

# Build your project (if using TypeScript or Vite)
RUN npm run build

# Expose the port (change to your app’s port if not 3000)
EXPOSE 3000

# Start the app
CMD ["npm", "start"]
