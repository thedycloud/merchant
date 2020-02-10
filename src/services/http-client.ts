import { Injectable } from '@angular/core';
import { Http, Headers, Response, RequestOptions, Jsonp } from '@angular/http';
import { Observable } from 'rxjs/Rx';
import { AuthService } from '../auth';

@Injectable()
export class HttpClient {
    private token:string = '';

    constructor(private http: Http, private jsonp: Jsonp) {}

    private createAuthorizationHeader(headers: Headers) {
        headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
        // headers.append('authorization', 'Basic d2hpemxpejp3aGl6bGl6MjAyMEAh' );
        // headers.append('authorization', 'Basic ' + btoa('whizliz:whizliz2020@!'));
        headers.append('Content-Type','application/json');
        // headers.append('Cache-Control','max-age=31536000, public');
        if (this.token.length>0){
            headers.append('token',this.token);
        }
        // headers.append('Access-Control-Allow-Origin','*');
    }

    public get(url) {
        let headers = new Headers();
        // this.createAuthorizationHeader(headers);
        headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
        // headers.append('authorization', 'Basic d2hpemxpejp3aGl6bGl6MjAyMEAh' );
        // headers.append('Cache-Control','max-age=31536000, public');
        // headers.append('authorization', 'Basic ' + btoa('hokeba:hokebaWGS104'));
        headers.append('Content-Type','application/json');
        if (this.token.length>0){
            headers.append('token',this.token);
        }
        const option = new RequestOptions({headers: headers})
        return this.http.get(url, option);
    }

    public delete(url) {
        let headers = new Headers();
        headers.append('api_key', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
        // headers.append('authorization', 'Basic d2hpemxpejp3aGl6bGl6MjAyMEAh' );
        // headers.append('Cache-Control','max-age=31536000, public');
        headers.append('token',this.token);
        let opt = new RequestOptions({ headers: headers });
        return this.http.delete(url, opt);
    }

    public post(url, data) {
        let headers = new Headers();
        this.createAuthorizationHeader(headers);
        return this.http.post(url, data, {
            headers: headers
        });
    }
    public patch(url, data) {
        let headers = new Headers();
        this.createAuthorizationHeader(headers);
        return this.http.patch(url, data, {
            headers: headers
        });
    }
    public responseData: any;
    public postWithFile (url: string, postData: any, files: File[]) {

        let headers = new Headers();
        headers.append('API_KEY', 'Basic 15cb7ebf9-3dcc-h28s-b056-2522c1eed03e');
        // headers.append('Cache-Control','max-age=31536000, public');
        if (this.token.length>0){
            headers.append('TOKEN',this.token);
        }
        let formData:FormData = new FormData();
        if (files){
            formData.append('image', files['0'],files['0'].name);
        }

        if(postData !=="" && postData !== undefined && postData !==null){
            for (var property in postData) {
                if (postData.hasOwnProperty(property)) {
                    console.log(property,postData[property])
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
                    reject(error);
                }
            );
        });
        return returnReponse;
    }
    public setToken(token:string){
        this.token = token;
    }
}
