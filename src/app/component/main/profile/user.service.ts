import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class UserService {
    private user = new BehaviorSubject({});
    currentUser = this.user.asObservable();

    constructor() { }

    changeUser(user: Object) {
        this.user.next(user);
    }
}