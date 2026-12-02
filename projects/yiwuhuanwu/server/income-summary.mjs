export function incomeSummary(s,where,args){
    return s.one(`SELECT COALESCE(SUM(CASE WHEN status IN ('paid','shipped','completed') THEN goods-refunded_goods-goods_settled ELSE 0 END),0) pending_credit,COALESCE(SUM(goods_settled),0) settled_credit,COALESCE(SUM(refunded_goods),0) refunded_credit,COALESCE(SUM(CASE WHEN status IN ('paid','shipped','completed') THEN shipping-refunded_shipping-shipping_settled ELSE 0 END),0) pending_cash,COALESCE(SUM(shipping_settled),0) settled_cash,COALESCE(SUM(refunded_shipping),0) refunded_cash FROM orders WHERE ${where}`,...args);
}
