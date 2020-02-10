/* * * ./app/comments/components/comment.service.ts * * */
// Imports
import { Injectable }     from '@angular/core';
import { Http, Response, Headers, RequestOptions } from '@angular/http';
import { Category }           from '../model/category';
import {Observable} from 'rxjs/Rx';

// Import RxJs required methods
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/catch';

@Injectable()
export class CategoryService {
     // Resolve HTTP using the constructor
     constructor (private http: Http) {}
     // private instance variable to hold base url
     private commentsUrl = 'http://localhost:4000/';
    //private commentsUrl = 'https://scotch-http-api.herokuapp.com/api/comments';

     // Fetch all existing comments
     getComments() : Observable<Category[]>{
         // ...using get request
         return this.http.get(this.commentsUrl + 'api/category')
            // ...and calling .json() on the response to return data
             //.map(this.extractData)
             .map((res:Response) => res.json())
             //...errors if any
             .catch((error:any) => Observable.throw(error.json().error || 'Server error'));

     }

     getPromoPerCategory(): Observable<Category[]>{
         // ...using get request
         return this.http.get(this.commentsUrl + 'api/promoPerCategory')
            // ...and calling .json() on the response to return data
             //.map(this.extractData)
             .map((res:Response) => res.json())
             //...errors if any
             .catch((error:any) => Observable.throw(error.json().error || 'Server error'));

     }
     private extractData(res: Response) {
        let body = res.json();
        console.log(body)
        return body;
      }


}
