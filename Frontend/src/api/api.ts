export interface WidgetParam {
  name: string;
  type: 'integer' | 'string';
}

export interface WidgetDefinition {
  name: string;
  description?: string;
  params: WidgetParam[];
}

export interface ServiceDefinition {
  name: string;
  widgets: WidgetDefinition[];
}

export interface AboutResponse {
  client: {
    host: string;
  };
  server: {
    current_time: number;
    services: ServiceDefinition[];
  };
}