import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions, StatusBar, Platform, TextInput,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

import { getProductImages } from '../utils/imageUtils';

const { width } = Dimensions.get('window');
const GREEN = '#065f46';
const SD = Platform.select({ ios:{shadowColor:'#000',shadowOffset:{width:0,height:3},shadowOpacity:0.08,shadowRadius:10}, android:{elevation:3} });

function tc(str) { if(!str)return''; const u=(str.match(/[A-Z]/g)||[]).length,a=(str.replace(/[^a-zA-Z]/g,'')||'').length; if(!a||u/a<0.55)return str; return str.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()); }
function fmtP(n) { const v=parseFloat(n); if(isNaN(v))return'0'; return Number.isInteger(v)?String(v):v.toFixed(2); }

export default function ProductDetailsScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart, cartItems, updateQuantity, setQuantityDirect } = useCart();

  const cartItem = cartItems.find(i => i._id === product._id);
  const cartQty  = cartItem?.quantity || 0;

  const [selectedImg, setSelectedImg] = useState(0);

  // const images   = product.images?.length ? product.images : product.image ? [product.image] : [];
  const images = getProductImages(product);
  const rawSale  = parseFloat(product.salePrice || 0);
  const rawPrice = parseFloat(product.price || 0);
  const selling  = rawSale > 0 ? rawSale : rawPrice;
  const hasDisc  = rawSale > 0 && rawPrice > rawSale;
  const discPct  = hasDisc ? Math.round(((rawPrice - rawSale) / rawPrice) * 100) : 0;
  const isOOS    = product.totalStock === 0;
  const isLow    = !isOOS && product.totalStock > 0 && product.totalStock < 10;

  // Category / Brand / Material chips
  const chips = [
    { label:'Category', value:product.category, icon:'grid-outline',     color:'#0369a1', bg:'#eff6ff' },
    { label:'Brand',    value:product.brand,    icon:'ribbon-outline',    color:'#7c3aed', bg:'#f5f3ff' },
    { label:'Material', value:product.material, icon:'leaf-outline',      color:'#15803d', bg:'#f0fdf4' },
  ].filter(c => c.value);

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#f7f6f2"/>

      {/* Image area */}
      <View style={s.imgArea}>
        {images.length > 0
          ? <Image source={{ uri: images[selectedImg] }} style={s.mainImg} contentFit="contain" placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }} transition={200}/>
          : <View style={s.imgPlaceholder}><Ionicons name="cube-outline" size={60} color="#cbd5e1"/></View>}

        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={19} color="#1e293b"/>
        </TouchableOpacity>

        <TouchableOpacity style={[s.backBtn, { right:16, left:undefined }]} activeOpacity={0.85}>
          <Ionicons name="heart-outline" size={19} color="#1e293b"/>
        </TouchableOpacity>

        {hasDisc && (
          <View style={s.imgBadge}><Text style={s.imgBadgeTxt}>{discPct}% off</Text></View>
        )}

        {images.length > 1 && (
          <View style={s.counter}><Text style={s.counterTxt}>{selectedImg+1}/{images.length}</Text></View>
        )}
      </View>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <View style={s.thumbRow}>
          {images.map((uri, i) => (
            <TouchableOpacity key={i} onPress={() => setSelectedImg(i)}
              style={[s.thumb, i === selectedImg && s.thumbActive]}>
<Image
  source={{ uri }}
  style={s.thumbImg}
  contentFit="cover"
  transition={150}
/>            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Scrollable details */}
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}>

        <View style={s.titleBlock}>
          <Text style={s.title}>{tc(product.title)}</Text>

          <View style={s.priceRow}>
            <Text style={s.price}>₹{fmtP(selling)}</Text>
            {hasDisc && <Text style={s.origPrice}>₹{fmtP(rawPrice)}</Text>}
            {hasDisc && <View style={s.discBadge}><Text style={s.discTxt}>{discPct}% off</Text></View>}
          </View>

          {isOOS && (
            <View style={[s.stockBadge, { backgroundColor:'#fee2e2' }]}>
              <Ionicons name="close-circle-outline" size={13} color="#ef4444"/>
              <Text style={[s.stockTxt, { color:'#ef4444' }]}>Out of stock</Text>
            </View>
          )}
          {isLow && (
            <View style={[s.stockBadge, { backgroundColor:'#fff7ed' }]}>
              <Ionicons name="warning-outline" size={13} color="#f97316"/>
              <Text style={[s.stockTxt, { color:'#f97316' }]}>Only {product.totalStock} left in stock</Text>
            </View>
          )}
        </View>

        {/* Category / Brand / Material chips */}
        {chips.length > 0 && (
          <View style={s.chipsWrap}>
            {chips.map(({ label, value, icon, color, bg }) => (
              <View key={label} style={[s.chip, { backgroundColor:bg, borderColor:color+'25' }]}>
                <View style={[s.chipIcon, { backgroundColor:color+'18' }]}>
                  <Ionicons name={icon} size={12} color={color}/>
                </View>
                <View>
                  <Text style={[s.chipLabel, { color }]}>{label}</Text>
                  <Text style={[s.chipValue, { color }]}>{tc(String(value))}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Filter button — navigate to ProductList with this product's category */}
        {product.category && (
          <TouchableOpacity
            style={s.viewCatBtn}
            onPress={() => navigation.navigate('ProductList', {
              filterCategory: product.category,
              filterLabel: tc(product.category),
            })}
            activeOpacity={0.8}
          >
            <Ionicons name="grid-outline" size={14} color={GREEN}/>
            <Text style={s.viewCatTxt}>View all in {tc(product.category)}</Text>
            <Ionicons name="chevron-forward" size={13} color={GREEN}/>
          </TouchableOpacity>
        )}

        <View style={s.divider}/>

        {/* Description */}
        <View style={s.descBlock}>
          <Text style={s.descTitle}>Description</Text>
          <Text style={s.desc}>
            {product.description || 'No description available for this product. Please contact us for more details.'}
          </Text>
        </View>

        {/* Trust row */}
        <View style={s.trustRow}>
          {[
            { icon:'car-outline',             label:'Pan India delivery' },
            { icon:'shield-checkmark-outline', label:'Verified quality' },
            { icon:'refresh-outline',          label:'Easy returns' },
          ].map(t => (
            <View key={t.label} style={s.trustItem}>
              <View style={s.trustIcon}><Ionicons name={t.icon} size={16} color={GREEN}/></View>
              <Text style={s.trustLbl}>{t.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Sticky bottom bar */}
      <View style={s.bar}>
        {isOOS ? (
          <View style={s.oosBar}><Text style={s.oosTxt}>Out of Stock</Text></View>
        ) : cartQty > 0 ? (
          <View style={s.barInCart}>
            {/* Editable stepper */}
            <View style={s.barStepper}>
              <TouchableOpacity style={s.barStepBtn} onPress={() => updateQuantity(product._id, 'minus')}
                hitSlop={{ top:8, bottom:8, left:8, right:8 }}>
                <Ionicons name="remove" size={18} color={GREEN}/>
              </TouchableOpacity>
              <TextInput
                style={s.barStepInput}
                value={String(cartQty)}
                onChangeText={v => setQuantityDirect(product._id, v)}
                keyboardType="number-pad"
                selectTextOnFocus
              />
              <TouchableOpacity style={s.barStepBtn} onPress={() => addToCart(product, 1)}
                hitSlop={{ top:8, bottom:8, left:8, right:8 }}>
                <Ionicons name="add" size={18} color={GREEN}/>
              </TouchableOpacity>
            </View>

            <View style={s.barTotal}>
              <Text style={s.barTotalLbl}>Total</Text>
              <Text style={s.barTotalVal}>₹{(selling * cartQty).toFixed(2)}</Text>
            </View>

            <TouchableOpacity style={s.goCartBtn}
              onPress={() => navigation.navigate('Cart')} activeOpacity={0.88}>
              <Ionicons name="bag-outline" size={16} color="#fff"/>
              <Text style={s.goCartTxt}>View cart</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={s.addBtn} onPress={() => addToCart(product, 1)} activeOpacity={0.88}>
            <Ionicons name="cart-outline" size={18} color="#fff"/>
            <Text style={s.addTxt}>Add to Cart · ₹{fmtP(selling)}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:'#fff' },

  imgArea       : { width, height:width*0.68, backgroundColor:'#f7f6f2', position:'relative', justifyContent:'center', alignItems:'center' },
  mainImg       : { width:'100%', height:'100%' },
  imgPlaceholder: { justifyContent:'center', alignItems:'center' },
  backBtn       : { position:'absolute', top:Platform.OS==='ios'?54:16, left:16, width:38, height:38, backgroundColor:'#fff', borderRadius:13, justifyContent:'center', alignItems:'center', ...SD },
  imgBadge      : { position:'absolute', top:Platform.OS==='ios'?54:16, right:62, backgroundColor:'#dcfce7', paddingHorizontal:9, paddingVertical:4, borderRadius:20 },
  imgBadgeTxt   : { fontSize:11, fontWeight:'700', color:GREEN },
  counter       : { position:'absolute', bottom:12, right:14, backgroundColor:'rgba(0,0,0,0.35)', paddingHorizontal:9, paddingVertical:3, borderRadius:20 },
  counterTxt    : { color:'#fff', fontSize:11, fontWeight:'500' },

  thumbRow   : { flexDirection:'row', paddingHorizontal:14, paddingVertical:10, gap:8, backgroundColor:'#fafafa', borderBottomWidth:0.5, borderBottomColor:'#f1f5f9' },
  thumb      : { width:52, height:52, borderRadius:11, overflow:'hidden', borderWidth:2, borderColor:'transparent' },
  thumbActive: { borderColor:GREEN },
  thumbImg   : { width:'100%', height:'100%' },

  scroll: { flex:1 },

  titleBlock: { padding:16, paddingBottom:8 },
  title     : { fontSize:19, fontWeight:'700', color:'#0f172a', lineHeight:26, marginBottom:10, letterSpacing:-0.3 },
  priceRow  : { flexDirection:'row', alignItems:'center', gap:10, marginBottom:10 },
  price     : { fontSize:26, fontWeight:'800', color:GREEN, letterSpacing:-0.5 },
  origPrice : { fontSize:16, color:'#cbd5e1', textDecorationLine:'line-through', fontWeight:'500' },
  discBadge : { backgroundColor:'#dcfce7', paddingHorizontal:9, paddingVertical:4, borderRadius:20 },
  discTxt   : { color:GREEN, fontSize:12, fontWeight:'700' },
  stockBadge: { flexDirection:'row', alignItems:'center', gap:5, alignSelf:'flex-start', paddingHorizontal:10, paddingVertical:5, borderRadius:20, marginTop:4 },
  stockTxt  : { fontSize:12, fontWeight:'600' },

  chipsWrap : { flexDirection:'row', flexWrap:'wrap', gap:8, paddingHorizontal:16, paddingBottom:8 },
  chip      : { flexDirection:'row', alignItems:'center', gap:8, borderRadius:12, borderWidth:1, paddingHorizontal:11, paddingVertical:8, ...SD },
  chipIcon  : { width:26, height:26, borderRadius:8, justifyContent:'center', alignItems:'center' },
  chipLabel : { fontSize:9, fontWeight:'600', textTransform:'uppercase', letterSpacing:0.4, marginBottom:1 },
  chipValue : { fontSize:12, fontWeight:'700' },

  viewCatBtn: { flexDirection:'row', alignItems:'center', gap:6, marginHorizontal:16, marginBottom:8, backgroundColor:'#f0fdf4', borderRadius:10, paddingHorizontal:12, paddingVertical:9, borderWidth:1, borderColor:'#dcfce7' },
  viewCatTxt: { flex:1, fontSize:13, color:GREEN, fontWeight:'600' },

  divider  : { height:0.5, backgroundColor:'#f1f5f9', marginHorizontal:16, marginVertical:8 },
  descBlock: { paddingHorizontal:16, paddingBottom:16 },
  descTitle: { fontSize:14, fontWeight:'700', color:'#0f172a', marginBottom:8 },
  desc     : { fontSize:14, color:'#64748b', lineHeight:22 },

  trustRow : { flexDirection:'row', paddingHorizontal:14, paddingBottom:20, gap:8 },
  trustItem: { flex:1, alignItems:'center', gap:5, backgroundColor:'#f8fafc', borderRadius:12, padding:10, borderWidth:0.5, borderColor:'#e2e8f0' },
  trustIcon: { width:32, height:32, backgroundColor:'#dcfce7', borderRadius:10, justifyContent:'center', alignItems:'center' },
  trustLbl : { fontSize:10, color:'#475569', fontWeight:'500', textAlign:'center' },

  bar      : { position:'absolute', bottom:0, left:0, right:0, backgroundColor:'#fff', paddingHorizontal:16, paddingVertical:12, paddingBottom:Platform.OS==='ios'?28:14, borderTopWidth:0.5, borderTopColor:'#e2e8f0', ...SD },
  oosBar   : { backgroundColor:'#f1f5f9', borderRadius:15, height:52, justifyContent:'center', alignItems:'center' },
  oosTxt   : { fontSize:14, color:'#94a3b8', fontWeight:'700' },
  addBtn   : { backgroundColor:GREEN, borderRadius:15, height:52, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8 },
  addTxt   : { color:'#fff', fontSize:15, fontWeight:'700' },

  barInCart  : { flexDirection:'row', alignItems:'center', gap:10 },
  barStepper : { flexDirection:'row', alignItems:'center', backgroundColor:'#f0fdf4', borderWidth:1.5, borderColor:'#dcfce7', borderRadius:13, height:52, overflow:'hidden' },
  barStepBtn : { width:44, height:'100%', justifyContent:'center', alignItems:'center' },
  barStepInput: { width:40, height:'100%', textAlign:'center', fontSize:17, fontWeight:'800', color:'#0f172a', padding:0 },
  barTotal   : { flex:1 },
  barTotalLbl: { fontSize:10, color:'#94a3b8', fontWeight:'500' },
  barTotalVal: { fontSize:18, fontWeight:'800', color:'#0f172a', letterSpacing:-0.3 },
  goCartBtn  : { backgroundColor:GREEN, borderRadius:13, height:52, paddingHorizontal:16, flexDirection:'row', alignItems:'center', gap:6 },
  goCartTxt  : { color:'#fff', fontSize:13, fontWeight:'700' },
});