export {}; // this file needs to be a module

String.prototype.toLowerFirstLetter = function (this: string) {  
  return this.charAt(0).toLowerCase() + this.slice(1);
};
