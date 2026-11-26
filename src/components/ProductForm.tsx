import React, { useState, useEffect } from 'react';
import { useProducts } from '../context/ProductContext';
import { Product } from '../types';
import { RotateCw } from 'lucide-react';

interface ProductFormProps {
  productToEdit?: Product | null;
  onClose: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({ productToEdit, onClose }) => {
  const { addProduct, updateProduct, categories, addCategory } = useProducts();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [providerPrice, setProviderPrice] = useState('');
  const [margin1kg, setMargin1kg] = useState('40');
  const [margin500g, setMargin500g] = useState('45');
  const [margin250g, setMargin250g] = useState('50');
  const [price1kg, setPrice1kg] = useState('');
  const [price500g, setPrice500g] = useState('');
  const [price250g, setPrice250g] = useState('');
  const [category, setCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setDescription(productToEdit.description || '');
      setProviderPrice(productToEdit.providerPrice?.toString() || '');
      setMargin1kg(productToEdit.margin1kg?.toString() || '40');
      setMargin500g(productToEdit.margin500g?.toString() || '45');
      setMargin250g(productToEdit.margin250g?.toString() || '50');
      setPrice1kg(productToEdit.price1kg?.toString() || '');
      setPrice500g(productToEdit.price500g?.toString() || '');
      setPrice250g(productToEdit.price250g?.toString() || '');
      setCategory(productToEdit.category);
    } else {
      if (categories.length > 0) setCategory(categories[0].id);
    }
  }, [productToEdit, categories]);

  const roundTo100 = (num: number) => Math.round(num / 100) * 100;

  const calculatePrices = (baseStr: string, m1: string, m500: string, m250: string) => {
    const base = parseFloat(baseStr);
    if (!isNaN(base)) {
      const p1 = base * (1 + parseFloat(m1) / 100);
      const p500 = (base / 2) * (1 + parseFloat(m500) / 100);
      const p250 = (base / 4) * (1 + parseFloat(m250) / 100);
      
      setPrice1kg(Math.round(p1).toString());
      setPrice500g(Math.round(p500).toString());
      setPrice250g(Math.round(p250).toString());
    }
  };

  const handleProviderPriceChange = (val: string) => {
    setProviderPrice(val);
    calculatePrices(val, margin1kg, margin500g, margin250g);
  };

  const handleMarginChange = (weight: '1kg' | '500g' | '250g', val: string) => {
    if (weight === '1kg') {
      setMargin1kg(val);
      calculatePrices(providerPrice, val, margin500g, margin250g);
    } else if (weight === '500g') {
      setMargin500g(val);
      calculatePrices(providerPrice, margin1kg, val, margin250g);
    } else if (weight === '250g') {
      setMargin250g(val);
      calculatePrices(providerPrice, margin1kg, margin500g, val);
    }
  };

  const handleManualRound = () => {
    if (price1kg) setPrice1kg(roundTo100(parseFloat(price1kg)).toString());
    if (price500g) setPrice500g(roundTo100(parseFloat(price500g)).toString());
    if (price250g) setPrice250g(roundTo100(parseFloat(price250g)).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalCategoryId = category;

    if (showNewCategoryInput && newCategory.trim()) {
      addCategory(newCategory);
      const existing = categories.find(c => c.name.toLowerCase() === newCategory.toLowerCase());
      if (existing) finalCategoryId = existing.id;
    }

    const productData = {
      name,
      description,
      providerPrice: providerPrice ? parseFloat(providerPrice) : undefined,
      margin1kg: margin1kg ? parseFloat(margin1kg) : undefined,
      margin500g: margin500g ? parseFloat(margin500g) : undefined,
      margin250g: margin250g ? parseFloat(margin250g) : undefined,
      price1kg: price1kg ? parseFloat(price1kg) : undefined,
      price500g: price500g ? parseFloat(price500g) : undefined,
      price250g: price250g ? parseFloat(price250g) : undefined,
      category: finalCategoryId
    };

    if (productToEdit) {
      updateProduct(productToEdit.id, productData);
    } else {
      addProduct(productData);
    }
    onClose();
  };

  const rowStyle: React.CSSProperties = { 
    display: 'flex', 
    gap: '0.4rem', 
    alignItems: 'flex-end', 
    marginBottom: '0.8rem' 
  };
  
  const labelStyle: React.CSSProperties = { 
    display: 'block', 
    marginBottom: '0.3rem', 
    fontSize: '0.75rem', 
    fontWeight: 'bold', 
    color: '#555' 
  };

  const inputStyle: React.CSSProperties = { 
    width: '100%', 
    padding: '0.4rem', 
    border: '1px solid #ccc', 
    borderRadius: '4px' 
  };

  const roundBtnStyle: React.CSSProperties = {
    padding: '0.4rem 0.6rem',
    background: '#F5EFE6',
    border: '1px solid #4A3B2A',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#4A3B2A'
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', color: '#333' }}>
      <div>
        <label style={labelStyle}>Nombre del Producto</label>
        <input 
          type="text" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required 
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Descripción (Ingredientes/Detalles)</label>
        <input 
          type="text" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          placeholder="Ej: Nuez, almendra, maní..."
          style={inputStyle}
        />
      </div>

      <div style={{ background: '#f0f7f0', padding: '0.8rem', borderRadius: '8px', border: '1px solid #2E7D32' }}>
        <label style={{ ...labelStyle, color: '#1B5E20' }}>
          Precio de Proveedor (Costo base)
        </label>
        <input 
          type="number" 
          value={providerPrice} 
          onChange={(e) => handleProviderPriceChange(e.target.value)} 
          placeholder="Costo base"
          style={{ ...inputStyle, border: '1px solid #2E7D32' }}
        />
      </div>

      <div style={{ borderTop: '1px solid #eee', paddingTop: '0.8rem' }}>
        {/* Fila 1kg */}
        <div style={rowStyle}>
          <div style={{ flex: 3 }}>
            <label style={labelStyle}>Precio 1 Kg</label>
            <input 
              type="number" 
              value={price1kg} 
              onChange={(e) => setPrice1kg(e.target.value)} 
              style={inputStyle}
            />
          </div>
          <div style={{ flex: 1.5 }}>
            <label style={labelStyle}>% Gan.</label>
            <input 
              type="number" 
              value={margin1kg} 
              onChange={(e) => handleMarginChange('1kg', e.target.value)} 
              style={inputStyle}
            />
          </div>
          <button 
            type="button" 
            onClick={() => {
              const val = parseFloat(price1kg);
              if (!isNaN(val)) setPrice1kg(roundTo100(val).toString());
            }}
            style={roundBtnStyle}
            title="Redondear"
          >
            <RotateCw size={14} />
          </button>
        </div>

        {/* Fila 500g */}
        <div style={rowStyle}>
          <div style={{ flex: 3 }}>
            <label style={labelStyle}>Precio 500 gr</label>
            <input 
              type="number" 
              value={price500g} 
              onChange={(e) => setPrice500g(e.target.value)} 
              style={inputStyle}
            />
          </div>
          <div style={{ flex: 1.5 }}>
            <label style={labelStyle}>% Gan.</label>
            <input 
              type="number" 
              value={margin500g} 
              onChange={(e) => handleMarginChange('500g', e.target.value)} 
              style={inputStyle}
            />
          </div>
          <button 
            type="button" 
            onClick={() => {
              const val = parseFloat(price500g);
              if (!isNaN(val)) setPrice500g(roundTo100(val).toString());
            }}
            style={roundBtnStyle}
            title="Redondear"
          >
            <RotateCw size={14} />
          </button>
        </div>

        {/* Fila 250g */}
        <div style={rowStyle}>
          <div style={{ flex: 3 }}>
            <label style={labelStyle}>Precio 250 gr</label>
            <input 
              type="number" 
              value={price250g} 
              onChange={(e) => setPrice250g(e.target.value)} 
              style={inputStyle}
            />
          </div>
          <div style={{ flex: 1.5 }}>
            <label style={labelStyle}>% Gan.</label>
            <input 
              type="number" 
              value={margin250g} 
              onChange={(e) => handleMarginChange('250g', e.target.value)} 
              style={inputStyle}
            />
          </div>
          <button 
            type="button" 
            onClick={() => {
              const val = parseFloat(price250g);
              if (!isNaN(val)) setPrice250g(roundTo100(val).toString());
            }}
            style={roundBtnStyle}
            title="Redondear"
          >
            <RotateCw size={14} />
          </button>
        </div>
      </div>

      <div>
        <label style={labelStyle}>Categoría</label>
        {!showNewCategoryInput ? (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)} 
              style={{ ...inputStyle, flex: 1 }}
            >
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button 
              type="button" 
              onClick={() => setShowNewCategoryInput(true)}
              style={{ padding: '0 0.8rem', background: '#eee', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
            >
              +
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              value={newCategory} 
              onChange={(e) => setNewCategory(e.target.value)} 
              placeholder="Nueva Categoría"
              style={{ ...inputStyle, flex: 1 }}
            />
            <button 
              type="button" 
              onClick={() => setShowNewCategoryInput(false)}
              style={{ padding: '0 0.8rem', background: '#eee', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
            >
              X
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
        <button 
          type="button" 
          onClick={handleManualRound} 
          style={{ padding: '0.5rem 0.8rem', background: '#F5EFE6', color: '#4A3B2A', border: '1px solid #4A3B2A', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <RotateCw size={14} /> Redondear todos (al 100)
        </button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" onClick={onClose} style={{ padding: '0.5rem 0.8rem', background: '#eee', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Cancelar</button>
          <button type="submit" style={{ padding: '0.5rem 0.8rem', background: '#2E7D32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>
            {productToEdit ? 'Guardar' : 'Agregar'}
          </button>
        </div>
      </div>
    </form>
  );
};
