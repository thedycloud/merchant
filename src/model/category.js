"use strict";
var Category = (function () {
    function Category(id, name, classes, seq) {
        this.id = id;
        this.name = name;
        this.classes = classes;
        this.seq = seq;
    }
    return Category;
}());
exports.Category = Category;
var PromoPerCategory = (function () {
    function PromoPerCategory(id, name, classes, seq) {
        this.id = id;
        this.name = name;
        this.classes = classes;
        this.seq = seq;
    }
    return PromoPerCategory;
}());
exports.PromoPerCategory = PromoPerCategory;
//# sourceMappingURL=category.js.map