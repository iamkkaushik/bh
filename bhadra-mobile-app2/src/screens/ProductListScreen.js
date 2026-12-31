import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, Dimensions, TextInput, Platform, Modal, ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

import { getProductImage } from '../utils/imageUtils';

const { width } = Dimensions.get('window');
const CARD_W = (width - 36) / 2;
const GREEN  = '#065f46';

const TINTS = ['#EEF7F3','#F3EEF7','#F7F3EE','#EEF3F7','#F7EEEE','#F2F7EE'];
function tint(id) { let h=0; const s=String(id||''); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return TINTS[h%TINTS.length]; }
function tc(str) { if(!str)return''; const u=(str.match(/[A-Z]/g)||[]).length,a=(str.replace(/[^a-zA-Z]/g,'')||'').length; if(!a||u/a<0.6)return str; return str.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()); }
function getPricing(item) {
  const rs=parseFloat(item.salePrice||0),rp=parseFloat(item.price||0);
  const selling=rs>0?rs:rp, hasD=rs>0&&rp>rs;
  const id=String(item._id||'123'), fake=(id.charCodeAt(0)+id.charCodeAt(id.length-1))%11+5;
  const pct=hasD?Math.round(((rp-rs)/rp)*100):fake;
  const original=hasD?rp:selling/(1-fake/100);
  return { selling, original:parseFloat(original), pct };
}

const SORT_OPTIONS = [
  { label:'Price: Low → High', key:'price_asc'  },
  { label:'Price: High → Low', key:'price_desc' },
  { label:'Name A → Z',        key:'name_asc'   },
  { label:'Best Discount',     key:'discount'   },
];

const SD = Platform.select({ ios:{shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:8}, android:{elevation:2} });

export default function ProductListScreen({ route, navigation }) {
  const { filterCategory, filterBrand, filterMaterial, filterLabel } = route.params || {};

  const [all, setAll]           = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [sort, setSort]         = useState('price_asc');
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [activeCategory, setActiveCategory] = useState(filterCategory||'');
  const [activeBrand,    setActiveBrand]    = useState(filterBrand||'');
  const [activeMaterial, setActiveMaterial] = useState(filterMaterial||'');

  const { addToCart, cartItems, updateQuantity, setQuantityDirect } = useCart();
  const getQty = id => cartItems.find(i=>i._id===id)?.quantity??0;

  useEffect(() => {
    fetch('https://api.bhadracottage.in/api/shop/products/get')
      .then(r=>r.json()).then(d=>{setAll(d.data||[]);setLoading(false);})
      .catch(()=>setLoading(false));
  }, []);

  // Build filter options from data
  const categories = useMemo(()=>[...new Set(all.map(p=>p.category).filter(Boolean))], [all]);
  const brands     = useMemo(()=>[...new Set(all.map(p=>p.brand).filter(Boolean))], [all]);
  const materials  = useMemo(()=>[...new Set(all.map(p=>p.material).filter(Boolean))], [all]);

  const displayed = useMemo(() => {
    let list = [...all];
    if (activeCategory) list = list.filter(p=>p.category?.toLowerCase()===activeCategory.toLowerCase());
    if (activeBrand)    list = list.filter(p=>p.brand?.toLowerCase()===activeBrand.toLowerCase());
    if (activeMaterial) list = list.filter(p=>p.material?.toLowerCase()===activeMaterial.toLowerCase());
    if (search.trim()) { const q=search.toLowerCase(); list=list.filter(p=>p.title?.toLowerCase().includes(q)||p.brand?.toLowerCase().includes(q)||p.category?.toLowerCase().includes(q)); }
    switch(sort) {
      case 'price_asc':  list.sort((a,b)=>parseFloat(a.salePrice||a.price)-parseFloat(b.salePrice||b.price)); break;
      case 'price_desc': list.sort((a,b)=>parseFloat(b.salePrice||b.price)-parseFloat(a.salePrice||a.price)); break;
      case 'name_asc':   list.sort((a,b)=>(a.title||'').localeCompare(b.title||'')); break;
      case 'discount':   list.sort((a,b)=>getPricing(b).pct-getPricing(a).pct); break;
    }
    return list;
  }, [all, activeCategory, activeBrand, activeMaterial, search, sort]);

  const hasActiveFilter = !!(activeCategory||activeBrand||activeMaterial);
  const filterCount = [activeCategory,activeBrand,activeMaterial].filter(Boolean).length;

  function clearFilters() { setActiveCategory(''); setActiveBrand(''); setActiveMaterial(''); }

  const renderProduct = ({ item }) => {
    const img = getProductImage(item);
    const isOut = item.totalStock===0, isLow=!isOut&&item.totalStock<10;
    const qty = getQty(item._id);
    const { selling, original, pct } = getPricing(item);
    const bg = tint(item._id);

    return (
      <View style={p.card}>
        <TouchableOpacity activeOpacity={0.9} onPress={()=>navigation.navigate('ProductDetails',{product:item})}>
          <View style={[p.imgBox,{backgroundColor:bg}]}>
            {img ? (
              <Image
                source={{ uri: String(img).trim() }}
                style={p.img}
                contentFit="contain"
                placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
                transition={200}
              />
            ) : (
              <Ionicons name="cube-outline" size={36} color="#d1d5db"/>
            )}
            <View style={[p.badge,isOut&&{backgroundColor:'#fee2e2'}]}>
              <Text style={[p.badgeTxt,isOut&&{color:'#ef4444'}]}>{isOut?'Out of stock':`${pct}% off`}</Text>
            </View>
            {isLow&&!isOut ? (
              <View style={p.lowBadge}><Text style={p.lowTxt}>Only {item.totalStock} left</Text></View>
            ) : null}
          </View>
          <View style={p.cardBody}>
            <Text style={p.cardMeta} numberOfLines={1}>{tc(item.brand||item.category||'')}</Text>
            <Text style={p.cardTitle} numberOfLines={2}>{tc(item.title)}</Text>
            <View style={p.priceRow}>
              <Text style={p.saleP}>₹{parseFloat(selling.toFixed(2))}</Text>
              <Text style={p.origP}>₹{parseFloat(original.toFixed(2))}</Text>
            </View>
          </View>
        </TouchableOpacity>
        <View style={p.cardFoot}>
          {isOut ? (
            <View style={p.oosBtn}><Text style={p.oosTxt}>Out of stock</Text></View>
          ) : qty>0 ? (
            <View style={p.stepper}>
              <TouchableOpacity style={p.stepBtn} onPress={()=>updateQuantity(item._id,'minus')} hitSlop={{top:6,bottom:6,left:6,right:6}}><Ionicons name="remove" size={14} color={GREEN}/></TouchableOpacity>
              <TextInput style={p.stepInput} value={String(qty)} onChangeText={v=>setQuantityDirect(item._id,v)} keyboardType="number-pad" selectTextOnFocus/>
              <TouchableOpacity style={p.stepBtn} onPress={()=>updateQuantity(item._id,'plus')} hitSlop={{top:6,bottom:6,left:6,right:6}}><Ionicons name="add" size={14} color={GREEN}/></TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={p.addBtn} onPress={()=>addToCart(item,1)} activeOpacity={0.85}>
              <Ionicons name="add" size={15} color="#fff"/><Text style={p.addTxt}>Add</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) return (
    <View style={p.center}>
      <ActivityIndicator size="large" color={GREEN}/>
      <Text style={p.loadTxt}>Loading products…</Text>
    </View>
  );

  return (
    <View style={p.root}>
      {/* Search + Sort + Filter bar */}
      <View style={p.topBar}>
        <View style={p.searchBox}>
          <Ionicons name="search-outline" size={15} color="#9ca3af" style={{marginRight:7}}/>
          <TextInput style={p.searchInput} placeholder="Search…" placeholderTextColor="#9ca3af" value={search} onChangeText={setSearch}/>
          {search.length > 0 ? (
            <TouchableOpacity onPress={()=>setSearch('')}><Ionicons name="close-circle" size={15} color="#9ca3af"/></TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity style={[p.iconBtn,showFilter&&{backgroundColor:GREEN}]} onPress={()=>setShowFilter(true)}>
          <Ionicons name="options-outline" size={17} color={showFilter?'#fff':GREEN}/>
          {filterCount > 0 ? (
            <View style={p.iconBadge}><Text style={p.iconBadgeTxt}>{filterCount}</Text></View>
          ) : null}
        </TouchableOpacity>
        <TouchableOpacity style={[p.iconBtn,showSort&&{backgroundColor:GREEN}]} onPress={()=>setShowSort(v=>!v)}>
          <Ionicons name="swap-vertical-outline" size={17} color={showSort?'#fff':GREEN}/>
        </TouchableOpacity>
      </View>

      {/* Sort dropdown */}
      {showSort ? (
        <View style={p.sortDrop}>
          {SORT_OPTIONS.map(o=>(
            <TouchableOpacity key={o.key} style={[p.sortOpt,sort===o.key&&p.sortOptActive]} onPress={()=>{setSort(o.key);setShowSort(false);}}>
              <Text style={[p.sortOptTxt,sort===o.key&&{color:GREEN,fontWeight:'700'}]}>{o.label}</Text>
              {sort===o.key ? <Ionicons name="checkmark" size={15} color={GREEN}/> : null}
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      {/* Active filter chips */}
      {hasActiveFilter ? (
        <View style={p.filterChipRow}>
          {activeCategory ? <View style={p.filterChip}><Text style={p.filterChipTxt}>{activeCategory}</Text><TouchableOpacity onPress={()=>setActiveCategory('')} hitSlop={{top:4,bottom:4,left:4,right:4}}><Ionicons name="close" size={12} color={GREEN}/></TouchableOpacity></View> : null}
          {activeBrand ? <View style={p.filterChip}><Text style={p.filterChipTxt}>{activeBrand}</Text><TouchableOpacity onPress={()=>setActiveBrand('')} hitSlop={{top:4,bottom:4,left:4,right:4}}><Ionicons name="close" size={12} color={GREEN}/></TouchableOpacity></View> : null}
          {activeMaterial ? <View style={p.filterChip}><Text style={p.filterChipTxt}>{activeMaterial}</Text><TouchableOpacity onPress={()=>setActiveMaterial('')} hitSlop={{top:4,bottom:4,left:4,right:4}}><Ionicons name="close" size={12} color={GREEN}/></TouchableOpacity></View> : null}
          <TouchableOpacity onPress={clearFilters}><Text style={p.clearAll}>Clear all</Text></TouchableOpacity>
        </View>
      ) : null}

      {/* Result count */}
      <View style={p.countRow}>
        <Text style={p.countTxt}>{displayed.length} product{displayed.length!==1?'s':''}</Text>
        <Text style={p.sortActiveTxt}>{SORT_OPTIONS.find(o=>o.key===sort)?.label}</Text>
      </View>

      {displayed.length===0 ? (
        <View style={p.empty}>
          <Ionicons name="search-outline" size={52} color="#d1d5db"/>
          <Text style={p.emptyTitle}>No products found</Text>
          <Text style={p.emptySub}>Try a different search or clear filters</Text>
          {hasActiveFilter ? (
            <TouchableOpacity onPress={clearFilters} style={p.clearBtn}><Text style={p.clearBtnTxt}>Clear filters</Text></TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={i=>i._id}
          numColumns={2}
          columnWrapperStyle={{gap:10,paddingHorizontal:10}}
          contentContainerStyle={{paddingTop:10,paddingBottom:30,gap:10}}
          renderItem={renderProduct}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Text style={p.footTxt}>{displayed.length} products shown</Text>}
        />
      )}

      {/* Filter Modal */}
      <Modal visible={showFilter} animationType="slide" transparent onRequestClose={()=>setShowFilter(false)}>
        <View style={p.modalOverlay}>
          <View style={p.modalSheet}>
            <View style={p.modalHeader}>
              <Text style={p.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={()=>setShowFilter(false)} style={p.modalClose}><Ionicons name="close" size={20} color="#334155"/></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Category */}
              <Text style={p.filterSec}>Category</Text>
              <View style={p.filterOptions}>
                {categories.map(cat=>(
                  <TouchableOpacity key={cat} style={[p.filterOpt,activeCategory===cat&&p.filterOptActive]} onPress={()=>setActiveCategory(activeCategory===cat?'':cat)}>
                    <Text style={[p.filterOptTxt,activeCategory===cat&&{color:'#fff'}]}>{tc(cat)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {/* Brand */}
              <Text style={p.filterSec}>Brand</Text>
              <View style={p.filterOptions}>
                {brands.map(b=>(
                  <TouchableOpacity key={b} style={[p.filterOpt,activeBrand===b&&p.filterOptActive]} onPress={()=>setActiveBrand(activeBrand===b?'':b)}>
                    <Text style={[p.filterOptTxt,activeBrand===b&&{color:'#fff'}]}>{tc(b)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {/* Material */}
              <Text style={p.filterSec}>Material</Text>
              <View style={p.filterOptions}>
                {materials.map(m=>(
                  <TouchableOpacity key={m} style={[p.filterOpt,activeMaterial===m&&p.filterOptActive]} onPress={()=>setActiveMaterial(activeMaterial===m?'':m)}>
                    <Text style={[p.filterOptTxt,activeMaterial===m&&{color:'#fff'}]}>{tc(m)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{height:20}}/>
            </ScrollView>
            <View style={p.modalFoot}>
              <TouchableOpacity style={p.modalClearBtn} onPress={()=>{clearFilters();setShowFilter(false);}}><Text style={p.modalClearTxt}>Clear all</Text></TouchableOpacity>
              <TouchableOpacity style={p.modalApplyBtn} onPress={()=>setShowFilter(false)}><Text style={p.modalApplyTxt}>Apply</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const p = StyleSheet.create({
  root   :{ flex:1, backgroundColor:'#f8fafc' },
  center :{ flex:1, alignItems:'center', justifyContent:'center', gap:10 },
  loadTxt:{ fontSize:13, color:'#94a3b8' },

  topBar    :{ flexDirection:'row', alignItems:'center', gap:8, paddingHorizontal:12, paddingVertical:10, backgroundColor:'#fff', borderBottomWidth:0.5, borderBottomColor:'#e5e7eb' },
  searchBox :{ flex:1, flexDirection:'row', alignItems:'center', backgroundColor:'#f1f5f9', borderRadius:11, paddingHorizontal:12, height:40 },
  searchInput:{ flex:1, fontSize:14, color:'#0f172a', padding:0 },
  iconBtn   :{ width:40, height:40, borderRadius:11, backgroundColor:'#f0fdf4', justifyContent:'center', alignItems:'center', borderWidth:1, borderColor:'#dcfce7', position:'relative' },
  iconBadge :{ position:'absolute', top:4, right:4, width:14, height:14, backgroundColor:'#ef4444', borderRadius:7, justifyContent:'center', alignItems:'center' },
  iconBadgeTxt:{ color:'#fff', fontSize:8, fontWeight:'800' },

  sortDrop   :{ backgroundColor:'#fff', marginHorizontal:12, marginTop:2, borderRadius:14, borderWidth:0.5, borderColor:'#e5e7eb', overflow:'hidden', ...SD },
  sortOpt    :{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:16, paddingVertical:13, borderBottomWidth:0.5, borderBottomColor:'#f1f5f9' },
  sortOptActive:{ backgroundColor:'#f0fdf4' },
  sortOptTxt :{ fontSize:14, color:'#374151' },

  filterChipRow:{ flexDirection:'row', alignItems:'center', flexWrap:'wrap', paddingHorizontal:12, paddingVertical:8, gap:8 },
filterChip   :{ flexDirection:'row', alignItems:'center', gap:5, backgroundColor:'#f0fdf4', paddingHorizontal:10, paddingVertical:5, borderRadius:20, borderWidth:1, borderColor:'#dcfce7' },
  filterChipTxt:{ fontSize:12, fontWeight:'600', color:GREEN },
  clearAll     :{ fontSize:12, color:'#ef4444', fontWeight:'600' },

  countRow    :{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal:14, paddingVertical:6 },
  countTxt    :{ fontSize:12, color:'#64748b', fontWeight:'500' },
  sortActiveTxt:{ fontSize:11, color:'#94a3b8' },

  card    :{ width:CARD_W, backgroundColor:'#fff', borderRadius:16, overflow:'hidden', ...SD },
  imgBox  :{ height:140, justifyContent:'center', alignItems:'center', position:'relative' },
  img     :{ width:'90%', height:'90%' },
  badge   :{ position:'absolute', top:8, left:8, backgroundColor:'#dcfce7', paddingHorizontal:7, paddingVertical:3, borderRadius:20 },
  badgeTxt:{ fontSize:9, fontWeight:'700', color:GREEN },
  lowBadge:{ position:'absolute', bottom:6, left:6, backgroundColor:'#fff7ed', paddingHorizontal:6, paddingVertical:2, borderRadius:20 },
  lowTxt  :{ color:'#f97316', fontSize:9, fontWeight:'600' },
  cardBody:{ paddingHorizontal:10, paddingTop:10, paddingBottom:6 },
  cardMeta:{ fontSize:10, color:'#9ca3af', marginBottom:3 },
  cardTitle:{ fontSize:12, fontWeight:'500', color:'#1f2937', lineHeight:17, marginBottom:5, minHeight:34 },
  priceRow:{ flexDirection:'row', alignItems:'center', gap:5 },
  saleP   :{ fontSize:14, fontWeight:'700', color:GREEN },
  origP   :{ fontSize:11, color:'#9ca3af', textDecorationLine:'line-through' },
  cardFoot:{ paddingHorizontal:10, paddingBottom:10 },
  addBtn  :{ backgroundColor:GREEN, flexDirection:'row', alignItems:'center', justifyContent:'center', height:34, borderRadius:9, gap:4 },
  addTxt  :{ color:'#fff', fontSize:13, fontWeight:'700' },
  oosBtn  :{ backgroundColor:'#f1f5f9', height:34, borderRadius:9, justifyContent:'center', alignItems:'center' },
  oosTxt  :{ color:'#94a3b8', fontSize:12, fontWeight:'500' },
  stepper :{ flexDirection:'row', alignItems:'center', height:34, borderRadius:9, borderWidth:1.5, borderColor:GREEN, backgroundColor:'#f0fdf4', overflow:'hidden' },
  stepBtn :{ width:32, height:'100%', alignItems:'center', justifyContent:'center' },
  stepInput:{ width:34, height:'100%', textAlign:'center', fontSize:13, fontWeight:'700', color:'#0f172a', padding:0 },

  empty     :{ flex:1, alignItems:'center', justifyContent:'center', paddingTop:80 },
  emptyTitle:{ fontSize:18, fontWeight:'700', color:'#1f2937', marginTop:14 },
  emptySub  :{ fontSize:13, color:'#9ca3af', marginTop:5 },
  clearBtn  :{ backgroundColor:GREEN, borderRadius:10, paddingHorizontal:20, paddingVertical:10, marginTop:16 },
  clearBtnTxt:{ color:'#fff', fontSize:13, fontWeight:'700' },
  footTxt   :{ textAlign:'center', fontSize:12, color:'#d1d5db', paddingVertical:16 },

  // Modal
  modalOverlay:{ flex:1, backgroundColor:'rgba(0,0,0,0.4)', justifyContent:'flex-end' },
  modalSheet  :{ backgroundColor:'#fff', borderTopLeftRadius:24, borderTopRightRadius:24, maxHeight:'82%', paddingBottom:Platform.OS==='ios'?28:16 },
  modalHeader :{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:20, paddingVertical:16, borderBottomWidth:0.5, borderBottomColor:'#f1f5f9' },
  modalTitle  :{ fontSize:17, fontWeight:'700', color:'#0f172a' },
  modalClose  :{ width:32, height:32, backgroundColor:'#f1f5f9', borderRadius:10, justifyContent:'center', alignItems:'center' },
  filterSec   :{ fontSize:11, fontWeight:'700', color:'#94a3b8', letterSpacing:0.5, textTransform:'uppercase', marginHorizontal:16, marginTop:16, marginBottom:8 },
  filterOptions:{ flexDirection:'row', flexWrap:'wrap', paddingHorizontal:12, gap:8 },
  filterOpt   :{ paddingHorizontal:12, paddingVertical:7, borderRadius:20, backgroundColor:'#f1f5f9', borderWidth:1, borderColor:'#e2e8f0' },
  filterOptActive:{ backgroundColor:GREEN, borderColor:GREEN },
  filterOptTxt:{ fontSize:13, color:'#374151', fontWeight:'500' },
  modalFoot   :{ flexDirection:'row', gap:10, paddingHorizontal:16, paddingTop:14, borderTopWidth:0.5, borderTopColor:'#f1f5f9' },
  modalClearBtn:{ flex:1, height:48, borderRadius:13, borderWidth:1.5, borderColor:'#e2e8f0', justifyContent:'center', alignItems:'center' },
  modalClearTxt:{ fontSize:14, fontWeight:'600', color:'#64748b' },
  modalApplyBtn:{ flex:2, height:48, borderRadius:13, backgroundColor:GREEN, justifyContent:'center', alignItems:'center' },
  modalApplyTxt:{ fontSize:14, fontWeight:'700', color:'#fff' },
});