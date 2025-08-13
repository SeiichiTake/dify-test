import { Node, Edge } from 'reactflow';
import { getNodeTypeById } from '../types/nodeTypes';

export interface WorkflowNode {
  id: string;
  type: string;
  name: string;
  properties: any;
}

export interface DataFlowConnection {
  sourceNodeId: string;
  sourceOutputId: string;
  targetNodeId: string;
  targetInputId: string;
}

/**
 * 型の互換性をチェック
 */
export function isTypeCompatible(sourceType: string, targetType: string): boolean {
  // 完全一致の場合
  if (sourceType === targetType) return true;
  
  // any型は全てと互換
  if (sourceType === 'any' || targetType === 'any') return true;
  
  // string型の互換性
  if (targetType === 'string' && ['string', 'number', 'boolean'].indexOf(sourceType) !== -1) return true;
  
  // array型は配列として扱えるものと互換
  if (targetType === 'array' && sourceType === 'array') return true;
  
  // object型はオブジェクトとして扱えるものと互換
  if (targetType === 'object' && ['object', 'array'].indexOf(sourceType) !== -1) return true;
  
  // 画像関連の互換性
  if (targetType === 'image' && sourceType === 'image') return true;
  if (targetType === 'file' && ['image', 'file'].indexOf(sourceType) !== -1) return true;
  
  return false;
}

/**
 * エッジ接続の型互換性をチェック
 */
export function validateEdgeConnection(
  sourceNodeType: string, 
  sourceOutputId: string,
  targetNodeType: string, 
  targetInputId: string
): { valid: boolean; error?: string } {
  const sourceDef = getNodeTypeById(sourceNodeType);
  const targetDef = getNodeTypeById(targetNodeType);
  
  if (!sourceDef || !targetDef) {
    return { valid: false, error: 'ノード定義が見つかりません' };
  }
  
  // 出力定義を取得
  const sourceOutput = sourceDef.outputs?.find(o => o.id === sourceOutputId) || 
                       (sourceDef.outputs?.length ? sourceDef.outputs[0] : null);
  
  // 入力定義を取得
  const targetInput = targetDef.inputs?.find(i => i.id === targetInputId) ||
                      (targetDef.inputs?.length ? targetDef.inputs[0] : null);
  
  if (!sourceOutput) {
    return { valid: false, error: `出力 '${sourceOutputId}' が見つかりません` };
  }
  
  if (!targetInput) {
    return { valid: false, error: `入力 '${targetInputId}' が見つかりません` };
  }
  
  // 型互換性チェック
  if (!isTypeCompatible(sourceOutput.type, targetInput.type)) {
    return { 
      valid: false, 
      error: `型が互換性がありません: ${sourceOutput.type} → ${targetInput.type}` 
    };
  }
  
  return { valid: true };
}

/**
 * ワークフローのデータフローを解析し、自動的に変数参照を更新する
 */
export class WorkflowAnalyzer {
  
  /**
   * エッジからデータフローを解析
   */
  static analyzeDataFlow(nodes: Node[], edges: Edge[]): DataFlowConnection[] {
    const connections: DataFlowConnection[] = [];
    
    edges.forEach(edge => {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      
      if (sourceNode && targetNode) {
        const sourceNodeDef = getNodeTypeById(sourceNode.data?.nodeType || sourceNode.type);
        const targetNodeDef = getNodeTypeById(targetNode.data?.nodeType || targetNode.type);
        
        // ソースノードの出力を特定
        let sourceOutputId = 'output'; // デフォルト
        if (edge.sourceHandle) {
          sourceOutputId = edge.sourceHandle;
        } else if (sourceNodeDef?.outputs && sourceNodeDef.outputs.length > 0) {
          sourceOutputId = sourceNodeDef.outputs[0].id;
        }
        
        // ターゲットノードの入力を特定
        let targetInputId = 'input'; // デフォルト
        if (edge.targetHandle) {
          targetInputId = edge.targetHandle;
        } else if (targetNodeDef?.inputs && targetNodeDef.inputs.length > 0) {
          targetInputId = targetNodeDef.inputs[0].id;
        }
        
        connections.push({
          sourceNodeId: edge.source,
          sourceOutputId,
          targetNodeId: edge.target,
          targetInputId
        });
      }
    });
    
    return connections;
  }
  
  /**
   * ノードのプロンプトで使用する変数参照を自動生成
   */
  static generateVariableReference(targetNodeId: string, connections: DataFlowConnection[]): string {
    const incomingConnection = connections.find(conn => conn.targetNodeId === targetNodeId);
    
    if (incomingConnection) {
      return `{{${incomingConnection.sourceNodeId}.${incomingConnection.sourceOutputId}}}`;
    }
    
    return '{{input}}'; // フォールバック
  }
  
  /**
   * ワークフロー全体のプロンプトを自動更新
   */
  static updateWorkflowPrompts(nodes: WorkflowNode[], edges: Edge[]): WorkflowNode[] {
    const reactFlowNodes = nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: { x: 0, y: 0 }, // ダミーの位置（解析には不要）
      data: { nodeType: node.type }
    }));
    
    const connections = this.analyzeDataFlow(reactFlowNodes, edges);
    
    return nodes.map(node => {
      const nodeDefinition = getNodeTypeById(node.type);
      
      // LLMノードの場合、userPromptを自動更新
      if (node.type === 'llm' && node.properties) {
        const variableRef = this.generateVariableReference(node.id, connections);
        
        // 既存のuserPromptが基本的なものの場合のみ更新
        const currentPrompt = node.properties.userPrompt || '';
        if (currentPrompt.includes('{{input}}') || currentPrompt === '' || 
            currentPrompt === '{{input}}について詳しく説明してください。') {
          
          const updatedPrompt = `以下の内容を分析してください：\n\n${variableRef}`;
          
          return {
            ...node,
            properties: {
              ...node.properties,
              userPrompt: updatedPrompt
            }
          };
        }
      }
      
      // 条件分岐ノードの場合、条件を自動更新
      if (node.type === 'if_else' && node.properties) {
        const variableRef = this.generateVariableReference(node.id, connections);
        
        if (node.properties.operator === 'custom') {
          const currentCondition = node.properties.customCondition || '';
          if (currentCondition.includes('{{input}}')) {
            return {
              ...node,
              properties: {
                ...node.properties,
                customCondition: currentCondition.replace(/\{\{input\}\}/g, variableRef)
              }
            };
          }
        }
      }
      
      return node;
    });
  }
  
  /**
   * ワークフロー実行順序を取得
   */
  static getExecutionOrder(nodes: WorkflowNode[], edges: Edge[]): WorkflowNode[] {
    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const incomingEdges = new Map<string, string[]>();
    const outgoingEdges = new Map<string, string[]>();
    
    // エッジマップを構築
    edges.forEach(edge => {
      if (!incomingEdges.has(edge.target)) {
        incomingEdges.set(edge.target, []);
      }
      if (!outgoingEdges.has(edge.source)) {
        outgoingEdges.set(edge.source, []);
      }
      
      incomingEdges.get(edge.target)!.push(edge.source);
      outgoingEdges.get(edge.source)!.push(edge.target);
    });
    
    // トポロジカルソートで実行順序を決定
    const visited = new Set<string>();
    const result: WorkflowNode[] = [];
    
    const visit = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      
      visited.add(nodeId);
      const incoming = incomingEdges.get(nodeId) || [];
      incoming.forEach(visit);
      
      const node = nodeMap.get(nodeId);
      if (node) {
        result.push(node);
      }
    };
    
    nodes.forEach(node => visit(node.id));
    
    return result;
  }
  
  /**
   * ワークフローの妥当性チェック
   */
  static validateWorkflow(nodes: WorkflowNode[], edges: Edge[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // スタートノードの存在チェック
    const startNodes = nodes.filter(node => node.type === 'start');
    if (startNodes.length === 0) {
      errors.push('スタートノードが存在しません');
    }
    
    // エンドノードの存在チェック
    const endNodes = nodes.filter(node => node.type === 'end');
    if (endNodes.length === 0) {
      errors.push('エンドノードが存在しません');
    }
    
    // 孤立ノードのチェック
    const connectedNodes = new Set<string>();
    edges.forEach(edge => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    
    const isolatedNodes = nodes.filter(node => 
      !connectedNodes.has(node.id) && node.type !== 'start' && node.type !== 'end'
    );
    
    if (isolatedNodes.length > 0) {
      errors.push(`孤立したノードがあります: ${isolatedNodes.map(n => n.name).join(', ')}`);
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}