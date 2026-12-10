import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, use, useEffect, useState } from "react";

// Expo 概念 1: Context
// Context 是 React 的全局状态共享机制。ModelContext 让任何组件都能访问
// 当前选中的模型、模型列表，而不必一层层传 props。

export type Model = {
  id: string;
  label: string;
  subtitle?: string;
};

type ModelContextValue = {
  models: readonly Model[];
  selectedModel: string;
  setSelectedModel: (id: string) => void;
  extendedThinking: boolean;
  setExtendedThinking: (value: boolean) => void;
  isLoadingModels: boolean;
  refreshModels: () => Promise<void>;
};

const ModelContext = createContext<ModelContextValue | null>(null);

const API_CONFIG_KEY = "@api_config";
const SELECTED_MODEL_KEY = "@selected_model";

// 默认模型列表（API 拉取失败时的 fallback）
const DEFAULT_MODELS: readonly Model[] = [
  { id: "gpt-4o-mini", label: "GPT-4o Mini", subtitle: "Fast and affordable" },
  { id: "gpt-4o", label: "GPT-4o", subtitle: "Most capable" },
] as const;

export function ModelProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [models, setModels] = useState<readonly Model[]>(DEFAULT_MODELS);
  const [selectedModel, setSelectedModelState] = useState("gpt-4o-mini");
  const [extendedThinking, setExtendedThinking] = useState(true);
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  // Expo 概念 2: useEffect
  // 组件挂载后执行副作用。这里读取本地存储的选中模型。
  useEffect(() => {
    AsyncStorage.getItem(SELECTED_MODEL_KEY).then((id) => {
      if (id) setSelectedModelState(id);
    });
  }, []);

  const setSelectedModel = (id: string) => {
    setSelectedModelState(id);
    AsyncStorage.setItem(SELECTED_MODEL_KEY, id);
  };

  // Expo 概念 3: 网络请求
  // 从 OpenAI 兼容接口拉取模型列表。大多数中转站都支持 /v1/models。
  const refreshModels = async () => {
    setIsLoadingModels(true);
    try {
      const json = await AsyncStorage.getItem(API_CONFIG_KEY);
      if (!json) return;

      const { apiKey, baseURL } = JSON.parse(json);
      if (!apiKey || !baseURL) return;

      const res = await fetch(`${baseURL}/models`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const fetched: Model[] = data.data
        .filter((m: any) => m.id && !m.id.includes("embedding"))
        .map((m: any) => ({
          id: m.id,
          label: m.id,
          subtitle: m.owned_by || undefined,
        }))
        .sort((a: Model, b: Model) => a.id.localeCompare(b.id));

      if (fetched.length > 0) {
        setModels(fetched);
        // 如果当前选中的模型不在列表里，切到第一个
        if (!fetched.find((m) => m.id === selectedModel)) {
          setSelectedModel(fetched[0].id);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch models:", err);
      // 静默失败，保留默认列表
    } finally {
      setIsLoadingModels(false);
    }
  };

  return (
    <ModelContext
      value={{
        models,
        selectedModel,
        setSelectedModel,
        extendedThinking,
        setExtendedThinking,
        isLoadingModels,
        refreshModels,
      }}
    >
      {children}
    </ModelContext>
  );
}

export function useModel() {
  const context = use(ModelContext);
  if (!context) {
    throw new Error("useModel must be used within a ModelProvider");
  }
  return context;
}
