import {Injectable} from '@angular/core';
import {Http, Headers, RequestOptions, ResponseContentType} from '@angular/http';
import { AuthService } from '../auth';

@Injectable()
export class HttpClient {
    private token:string = '';

  constructor(private http: Http) {}
  


  createAuthorizationHeader(headers: Headers) {
      headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
      //headers.append('Authorization', 'Basic aG9rZWJhOmhva2ViYVdHUzEwNA==' );
      //headers.append('Authorization', 'Basic ' + btoa('hokeba:hokebaWGS104'));
      headers.append('Content-Type','application/json');

      headers.append('app_type', 'MERCHANT');

      // console.log('getToken',this.token)
      if (this.token.length>0){
          headers.append('token',this.token);
      }
      //headers.append('Access-Control-Allow-Origin','*');
  }

  createAuthorizationHeaderPostBlob(headers: Headers) {
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    
    headers.append('Content-Type','multipart/form-data');

    headers.append('app_type', 'MERCHANT');

    if (this.token.length>0){
      headers.append('token',this.token);
    }
    
  }


  createAuthorizationHeaderBlob(headers: Headers) {
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    // headers.append('Content-Type','application/json');
    // headers.append('Content-Disposition','attachment; filename=people-export.xlsx');
    // headers.append('responseType','blob');

    headers.append('app_type', 'MERCHANT');

    if (this.token.length>0){
        headers.append('token',this.token);
    }

  }

  get(url) {
    let headers = new Headers();
    this.createAuthorizationHeader(headers);
    return this.http.get(url, {
      headers: headers
    });
  }

  getBlob(url) {
    let headers = new Headers();
    this.createAuthorizationHeaderBlob(headers);
    return this.http.get(url, {
      headers: headers,
      responseType: ResponseContentType.Blob
    });
  }

  post(url, data) {
    let headers = new Headers();
    this.createAuthorizationHeader(headers);
    return this.http.post(url, data, {
      headers: headers
    });
  }

  postBlob(url, data) {
    let headers = new Headers();
    this.createAuthorizationHeaderBlob(headers);
    return this.http.post(url, data, {
      headers: headers
    });
  }
  patch(url, data) {
    let headers = new Headers();
    this.createAuthorizationHeader(headers);
    return this.http.patch(url, data, {
      headers: headers
    });
  }

  patchBlob(url, data) {
    let headers = new Headers();
    this.createAuthorizationHeaderBlob(headers);
    return this.http.patch(url, data, {
      headers: headers
    });
  }

  del(url) {
    let headers = new Headers();
    //this.createAuthorizationHeader(headers);
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    headers.append('Authorization', 'Basic aG9rZWJhOmhva2ViYVdHUzEwNA==' );
    headers.append('token',this.token);
    let opt = new RequestOptions({ headers: headers });
    return this.http.delete(url, opt);
  }

  delete(url) {
    let headers = new Headers();
    //this.createAuthorizationHeader(headers);
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    headers.append('Authorization', 'Basic aG9rZWJhOmhva2ViYVdHUzEwNA==' );
    headers.append('token',this.token);
    let opt = new RequestOptions({ headers: headers });
    return this.http.delete(url, opt);
  }

  deletee(url,body) {
    let headers = new Headers();
    //this.createAuthorizationHeader(headers);
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    headers.append('Authorization', 'Basic aG9rZWJhOmhva2ViYVdHUzEwNA==' );
    headers.append('token',this.token);
    let opt = new RequestOptions({ headers: headers ,body:body });
    return this.http.delete(url, opt);
  }

  responseData: any;
  postWithFile (url: string, postData: any, files: File[]) {

    let headers = new Headers();
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    if (this.token.length>0){
        headers.append('token',this.token);
    }
    //this.createAuthorizationHeader(headers);
    let formData:FormData = new FormData();
     for (let i = 0; i < files.length; i++) {
         //formData.append(`files[]`, files[i], files[i].name);
         formData.append('image-'+(i+1), files[i]['0'],files[i]['0'].name);
     }

    if(postData !=="" && postData !== undefined && postData !==null){
      for (var property in postData) {
          if (postData.hasOwnProperty(property)) {
              // console.log(property,postData[property])
              formData.append(property, postData[property]);
          }
      }
    }
    console.log('formData',formData);
    var returnReponse = new Promise((resolve, reject) => {
      this.http.post(url, formData, {
        headers: headers
      }).subscribe(
          res => {
            this.responseData = res.json();
            resolve(this.responseData);
          },
          error => {
            //this.router.navigate(['/login']);
            reject(error);
          }
      );
    });
    return returnReponse;
  }

  postWithImportFile (url: string, postData: any, files: File) {

    let headers = new Headers();
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    if (this.token.length>0){
        headers.append('token',this.token);
    }

    let formData:FormData = new FormData();
    formData.append('import', files, 'product');


    console.log('formData',formData);
    var returnReponse = new Promise((resolve, reject) => {
      this.http.post(url, formData, {
        headers: headers
      }).subscribe(
          res => {
            this.responseData = res.json();
            resolve(this.responseData);
          },
          error => {
            //this.router.navigate(['/login']);
            reject(error);
          }
      );
    });
    return returnReponse;

  }

  patchWithFile (url: string, postData: any, files: File[]) {

    let headers = new Headers();
    headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
    if (this.token.length>0){
        headers.append('token',this.token);
    }
    //this.createAuthorizationHeader(headers);
    let formData:FormData = new FormData();
     for (let i = 0; i < files.length; i++) {
         //formData.append(`files[]`, files[i], files[i].name);
         formData.append('image-'+(i+1), files[i]['0'],files[i]['0'].name);
     }

    if(postData !=="" && postData !== undefined && postData !==null){
      for (var property in postData) {
          if (postData.hasOwnProperty(property)) {
              // console.log(property,postData[property])
              formData.append(property, postData[property]);
          }
      }
  }

    var returnReponse = new Promise((resolve, reject) => {
      this.http.patch(url, formData, {
        headers: headers
      }).subscribe(
          res => {
            this.responseData = res.json();
            resolve(this.responseData);
          },
          error => {
            //this.router.navigate(['/login']);
            reject(error);
          }
      );
    });
    return returnReponse;
  }

  setToken(token:string){
      this.token = token;
  }
}
