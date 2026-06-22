// Type declarations so TypeScript accepts CSS imports used by the Expo web template.
declare module '*.css';

declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}
