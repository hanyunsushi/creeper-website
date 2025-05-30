// 日历条目类型
export interface CalendarEntry {
  date: string; // 格式：YYYY-MM-DD
  isWorkday: boolean;
  name?: string; // 节假日名称（可选）
}

// 存储日历数据的本地存储键名
export const CALENDAR_STORAGE_KEY = 'calendar_data';

// 从字符串解析日期，返回YYYY-MM-DD格式
export function formatDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

// 计算两个日期之间的天数差
export function getDaysDifference(date1: Date, date2: Date): number {
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// 保存日历数据到localStorage
export function saveCalendarData(data: CalendarEntry[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(data));
  }
}

// 从localStorage获取日历数据
export function getCalendarData(): CalendarEntry[] {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  }
  return [];
}

// 添加新的日历条目
export function addCalendarEntry(entry: CalendarEntry): void {
  const calendar = getCalendarData();
  // 检查是否已存在相同日期的条目
  const existingIndex = calendar.findIndex(item => item.date === entry.date);
  
  if (existingIndex >= 0) {
    // 更新现有条目
    calendar[existingIndex] = entry;
  } else {
    // 添加新条目
    calendar.push(entry);
  }
  
  saveCalendarData(calendar);
}

// 从今天起计算剩余的工作日和节假日
export function calculateRemainingDays(today: Date = new Date()): { workdays: number, holidays: number } {
  const calendar = getCalendarData();
  const todayString = formatDateString(today);
  
  // 过滤出今天及之后的日期
  const futureEntries = calendar.filter(entry => entry.date >= todayString);
  
  // 计算工作日和节假日
  const workdays = futureEntries.filter(entry => entry.isWorkday).length;
  const holidays = futureEntries.filter(entry => !entry.isWorkday).length;
  
  return { workdays, holidays };
}

// 导入日历数据（CSV格式：日期,是否工作日,名称）
export function importCalendarFromCSV(csvData: string): void {
  const lines = csvData.trim().split('\n');
  const calendar: CalendarEntry[] = [];
  
  // 跳过标题行
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length >= 2) {
      const entry: CalendarEntry = {
        date: parts[0].trim(),
        isWorkday: parts[1].trim().toLowerCase() === 'true',
      };
      
      if (parts.length > 2) {
        entry.name = parts[2].trim();
      }
      
      calendar.push(entry);
    }
  }
  
  saveCalendarData(calendar);
}

// 判断指定日期是否在工作时间（工作日9:00-18:00）
export function isWorkingHours(date: Date = new Date()): boolean {
  const calendar = getCalendarData();
  const dateString = formatDateString(date);
  
  // 查找日期是否在日历中
  const entry = calendar.find(item => item.date === dateString);
  
  // 如果找不到或不是工作日，则返回false
  if (!entry || !entry.isWorkday) {
    return false;
  }
  
  // 检查时间是否在9:00-18:00之间
  const hours = date.getHours();
  return hours >= 9 && hours < 18;
}

// 导出示例CSV
export function getExampleCSV(): string {
  return `日期,是否工作日,名称
2024-01-01,false,元旦
2024-01-02,true,
2024-01-03,true,
2024-01-04,true,
2024-01-05,true,
2024-01-06,false,周末
2024-01-07,false,周末
2024-01-08,true,
2024-01-09,true,
2024-01-10,true,
`;
} 